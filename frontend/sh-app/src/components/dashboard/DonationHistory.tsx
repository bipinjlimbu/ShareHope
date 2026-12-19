"use client";

import { useMemo, useState } from "react";

import {
    CalendarDays,
    CheckCircle2,
    History,
    Layers3,
    Package,
    Search,
    Wallet,
    XCircle,
    Eye,
} from "lucide-react";

import type {
    Donation,
    DonationItemList,
    DonationPaymentRecordList,
} from "@/types/donation";

import DonationHistorySkeleton from "@/components/skeleton/ngo-admin/DonationHistorySkeleton";
import DonationDetailsModal from "@/components/dashboard/DonationDetailsModal";

interface DonationHistoryProps {
    donations: Donation[];
    loading?: boolean;
    error?: string;
    title?: string;
    description?: string;
}

function StatusBadge({ status }: { status: string }) {
    const styles: Record<string, string> = {
        APPROVED: "border-green-200 bg-green-50 text-green-700",
    };

    const labels: Record<string, string> = {
        APPROVED: "Approved",
    };

    return (
        <span
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold ${styles[status] || "border-gray-200 bg-gray-50 text-gray-600"
                }`}
        >
            {status === "APPROVED" || status === "VERIFIED" ? (
                <CheckCircle2 size={13} />
            ) : (
                <XCircle size={13} />
            )}

            {labels[status] || status}
        </span>
    );
}

export default function DonationHistory({
    donations,
    loading = false,
    error = "",
    title = "Donation History",
    description = "Review approved fund donations and verified item donations.",
}: DonationHistoryProps) {
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedDonation, setSelectedDonation] =
        useState<Donation | null>(null);

    const approvedDonations = donations.filter(
        (donation) => donation.status === "APPROVED"
    );

    const fundDonations = donations.filter(
        (donation) => donation.donation_type === "FUND"
    );

    const itemDonations = donations.filter(
        (donation) => donation.donation_type === "ITEM"
    );

    const filteredDonations = useMemo(() => {
        const search = searchTerm.trim().toLowerCase();

        if (!search) {
            return donations;
        }

        return donations.filter((donation) => {
            const itemNames = (donation.items || [])
                .map((item) => item.item_name)
                .join(" ");

            const searchableValues = [
                donation.reference_number,
                donation.donor_name,
                donation.donor_email,
                donation.campaign?.title,
                donation.donation_type,
                donation.status,
                itemNames,
            ];

            return searchableValues.some((value) =>
                value?.toLowerCase().includes(search)
            );
        });
    }, [donations, searchTerm]);

    const formatDate = (date: string) =>
        new Date(date).toLocaleDateString("en-NP", {
            year: "numeric",
            month: "short",
            day: "2-digit",
        });

    if (loading) {
        return <DonationHistorySkeleton />;
    }

    return (
        <main className="min-h-screen w-full bg-[#FFFCF6] px-1.5 py-3 sm:px-2.5 sm:py-4 lg:px-3 xl:px-4 2xl:px-5">
            <div className="mx-auto w-full max-w-[1600px] space-y-6">
                <div className="rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm sm:p-7 lg:p-8">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                        <div className="min-w-0">
                            <h1 className="text-3xl font-bold tracking-tight text-[#183B2A] sm:text-4xl">
                                {title}
                            </h1>

                            <p className="mt-2 text-sm text-[#647568] sm:text-base">
                                {description}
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
                        {
                            label: "Total Completed Records",
                            value: donations.length,
                            icon: History,
                        },
                        {
                            label: "Approved Donations",
                            value: approvedDonations.length,
                            icon: CheckCircle2,
                        },
                        {
                            label: "Fund Donations",
                            value: fundDonations.length,
                            icon: Wallet,
                        },
                        {
                            label: "Item Donations",
                            value: itemDonations.length,
                            icon: Package,
                        },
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
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="text-lg font-bold text-[#183B2A]">
                                Completed Donation Records
                            </h2>

                            <p className="mt-1 text-sm text-[#829184]">
                                Only approved fund and verified item donations are displayed here.
                            </p>
                        </div>

                        <div className="relative w-full sm:max-w-xs">
                            <Search
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#829184]"
                                size={18}
                            />

                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Search history..."
                                className="w-full rounded-xl border border-[#DDE7D9] bg-[#FFFCF6] py-2.5 pl-10 pr-4 text-sm text-[#183B2A] outline-none transition placeholder:text-[#829184] focus:border-[#29904C] focus:ring-2 focus:ring-[#29904C]/10"
                            />
                        </div>
                    </div>

                    <div className="mt-5 overflow-x-auto rounded-xl border border-[#E5EDE3]">
                        <table className="w-full min-w-[1050px] border-collapse text-left">
                            <thead>
                                <tr className="border-b border-[#DDE7D9] bg-[#F4F8F0]">
                                    <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-[#526B56]">
                                        Donation ID
                                    </th>

                                    <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-[#526B56]">
                                        Donor
                                    </th>

                                    <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-[#526B56]">
                                        Campaign
                                    </th>

                                    <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-[#526B56]">
                                        Type
                                    </th>

                                    <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-[#526B56]">
                                        Donation Details
                                    </th>

                                    <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-[#526B56]">
                                        Status
                                    </th>

                                    <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-[#526B56]">
                                        Date
                                    </th>

                                    <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-[#526B56]">
                                        Action
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[#E8EDE4]">
                                {error ? (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="px-4 py-10 text-center text-sm text-red-600"
                                        >
                                            {error}
                                        </td>
                                    </tr>
                                ) : filteredDonations.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="px-4 py-10 text-center text-sm text-[#829184]"
                                        >
                                            {donations.length === 0
                                                ? "No completed donation records found."
                                                : "No donations match your search."}
                                        </td>
                                    </tr>
                                ) : (
                                    filteredDonations.map((donation) => (
                                        <tr
                                            key={donation.id}
                                            className="transition hover:bg-[#FAFCF8]"
                                        >
                                            <td className="px-4 py-4">
                                                <span className="whitespace-nowrap text-sm font-semibold text-[#183B2A]">
                                                    {donation.reference_number}
                                                </span>
                                            </td>

                                            <td className="px-4 py-4">
                                                <span className="whitespace-nowrap text-sm font-medium text-[#526B56]">
                                                    {donation.is_anonymous
                                                        ? "Anonymous Donor"
                                                        : donation.donor_name || "Unknown Donor"}
                                                </span>
                                            </td>

                                            <td className="max-w-[200px] px-4 py-4">
                                                <span className="text-sm font-medium leading-5 text-[#183B2A]">
                                                    {donation.campaign?.title || "Untitled Campaign"}
                                                </span>
                                            </td>

                                            <td className="px-4 py-4">
                                                <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#F1F7ED] px-3 py-1.5 text-xs font-semibold text-[#166534]">
                                                    {donation.donation_type === "FUND" ? (
                                                        <Wallet size={14} />
                                                    ) : (
                                                        <Package size={14} />
                                                    )}

                                                    {donation.donation_type === "FUND"
                                                        ? "Fund"
                                                        : "Item"}
                                                </span>
                                            </td>

                                            <td className="max-w-[230px] px-4 py-4">
                                                {donation.donation_type === "FUND" ? (
                                                    <div>
                                                        <p className="text-sm font-semibold text-[#166534]">
                                                            Fund Donation
                                                        </p>

                                                        <p className="mt-1 max-w-[200px] truncate text-xs text-[#829184]">
                                                            {donation.reference_number}
                                                        </p>
                                                    </div>
                                                ) : (
                                                    <div className="space-y-1">
                                                        {donation.items?.map((item) => (
                                                            <p
                                                                key={item.id}
                                                                className="text-sm text-[#526B56]"
                                                            >
                                                                {item.item_name}

                                                                <span className="ml-1 text-xs text-[#829184]">
                                                                    ({item.quantity} {item.unit})
                                                                </span>
                                                            </p>
                                                        ))}
                                                    </div>
                                                )}
                                            </td>

                                            <td className="px-4 py-4">
                                                <StatusBadge status={donation.status} />
                                            </td>

                                            <td className="px-4 py-4">
                                                <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm text-[#647568]">
                                                    <CalendarDays
                                                        size={14}
                                                        className="shrink-0 text-[#829184]"
                                                    />

                                                    {formatDate(donation.created_at)}
                                                </span>
                                            </td>

                                            <td className="px-4 py-4">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setSelectedDonation(donation)
                                                    }
                                                    className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#166534] px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#14532D]"
                                                >
                                                    <Eye size={15} />
                                                    View Details
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="mt-4 flex flex-col gap-2 text-xs text-[#829184] sm:flex-row sm:items-center sm:justify-between">
                        <p>
                            Showing {filteredDonations.length.toLocaleString("en-NP")} of{" "}
                            {donations.length.toLocaleString("en-NP")} completed donation records.
                        </p>

                        <p>
                            Scroll horizontally to view all columns.
                        </p>
                    </div>
                </div>
            </div>

            {selectedDonation && (
                <DonationDetailsModal
                    donation={selectedDonation}
                    payments={[] as DonationPaymentRecordList}
                    items={(selectedDonation.items || []) as DonationItemList}
                    onClose={() => setSelectedDonation(null)}
                />
            )}
        </main>
    );
}