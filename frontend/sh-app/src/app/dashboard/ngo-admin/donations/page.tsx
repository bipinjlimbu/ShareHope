import Link from "next/link";
import {
    ArrowDownLeft,
    CalendarDays,
    CheckCircle2,
    Clock3,
    Eye,
    Heart,
    Package,
    Search,
    Wallet,
} from "lucide-react";

const donations = [
    {
        id: "SH-DON-2026-001",
        donor: "Rahul Sharma",
        email: "rahul@example.com",
        campaign: "Education for Every Child",
        type: "FUND",
        amount: "NPR 5,000",
        transactionId: "TXN-ES-20261201-001",
        paymentStatus: "SUCCESS",
        status: "SUBMITTED",
        date: "Dec 08, 2026",
    },
    {
        id: "SH-DON-2026-002",
        donor: "Anonymous Donor",
        email: "Not provided",
        campaign: "Winter Relief Program",
        type: "ITEM",
        items: [
            { name: "Blankets", quantity: "10", unit: "pieces", condition: "NEW" },
            { name: "Warm Jackets", quantity: "5", unit: "pieces", condition: "USED" },
        ],
        status: "SUBMITTED",
        date: "Dec 07, 2026",
    },
    {
        id: "SH-DON-2026-003",
        donor: "Sita Thapa",
        email: "sita@example.com",
        campaign: "Food for Families",
        type: "FUND",
        amount: "NPR 2,500",
        transactionId: "TXN-ES-20261206-003",
        paymentStatus: "SUCCESS",
        status: "RECEIVED",
        date: "Dec 06, 2026",
    },
    {
        id: "SH-DON-2026-004",
        donor: "Aarav Karki",
        email: "aarav@example.com",
        campaign: "Education for Every Child",
        type: "ITEM",
        items: [
            { name: "School Bags", quantity: "8", unit: "pieces", condition: "NEW" },
        ],
        status: "SUBMITTED",
        date: "Dec 05, 2026",
    },
    {
        id: "SH-DON-2026-005",
        donor: "Nisha Rai",
        email: "nisha@example.com",
        campaign: "Food for Families",
        type: "FUND",
        amount: "NPR 1,000",
        transactionId: "TXN-ES-20261204-005",
        paymentStatus: "SUCCESS",
        status: "SUBMITTED",
        date: "Dec 04, 2026",
    },
];

function StatusBadge({ status }: { status: string }) {
    const styles: Record<string, string> = {
        SUBMITTED: "bg-amber-50 text-amber-700 border-amber-200",
        RECEIVED: "bg-blue-50 text-blue-700 border-blue-200",
        SUCCESS: "bg-green-50 text-green-700 border-green-200",
    };

    return (
        <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${styles[status] || "bg-gray-50 text-gray-600 border-gray-200"}`}
        >
            {status === "SUCCESS"
                ? "Payment Successful"
                : status.charAt(0) + status.slice(1).toLowerCase()}
        </span>
    );
}

export default function ReceivedDonationsPage() {
    return (
        <main className="min-h-screen w-full bg-[#FFFCF6] px-1.5 py-3 sm:px-2.5 sm:py-4 lg:px-3 xl:px-4 2xl:px-5">
            <div className="mx-auto w-full max-w-[1600px] space-y-6">
                <div className="rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm sm:p-7 lg:p-8">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                        <div className="min-w-0">
                            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#29904C]">
                                <ArrowDownLeft size={17} />
                                NGO Dashboard
                            </div>

                            <h1 className="text-3xl font-bold tracking-tight text-[#183B2A] sm:text-4xl">
                                Received Donations
                            </h1>

                            <p className="mt-2 text-sm text-[#647568] sm:text-base">
                                View all donations submitted to your campaigns.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <Link
                                href="/dashboard/ngo/donations"
                                className="rounded-xl bg-[#166534] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#14532D] focus:outline-none focus:ring-2 focus:ring-[#29904C] focus:ring-offset-2"
                            >
                                Donations
                            </Link>

                            <Link
                                href="/dashboard/ngo/verifications"
                                className="rounded-xl border border-[#DDE7D9] bg-white px-4 py-2.5 text-sm font-semibold text-[#496052] transition hover:bg-[#F4F8F0] focus:outline-none focus:ring-2 focus:ring-[#29904C] focus:ring-offset-2"
                            >
                                Verification
                            </Link>

                            <Link
                                href="/dashboard/ngo/history"
                                className="rounded-xl border border-[#DDE7D9] bg-white px-4 py-2.5 text-sm font-semibold text-[#496052] transition hover:bg-[#F4F8F0] focus:outline-none focus:ring-2 focus:ring-[#29904C] focus:ring-offset-2"
                            >
                                History
                            </Link>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                        { label: "Total Donations", value: "24", icon: Heart },
                        { label: "Fund Donations", value: "15", icon: Wallet },
                        { label: "Item Donations", value: "9", icon: Package },
                        { label: "Pending Review", value: "8", icon: Clock3 },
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
                                {item.value}
                            </p>
                        </div>
                    ))}
                </div>

                <div className="rounded-2xl border border-[#E5EDE3] bg-white p-4 shadow-sm sm:p-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="text-lg font-bold text-[#183B2A]">
                                Donation Records
                            </h2>

                            <p className="mt-1 text-sm text-[#829184]">
                                Recent donations received by your organization
                            </p>
                        </div>

                        <div className="relative w-full sm:max-w-xs">
                            <Search
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#829184]"
                                size={18}
                            />

                            <input
                                type="text"
                                placeholder="Search donations..."
                                className="w-full rounded-xl border border-[#DDE7D9] bg-[#FFFCF6] py-2.5 pl-10 pr-4 text-sm text-[#183B2A] outline-none transition placeholder:text-[#829184] focus:border-[#29904C] focus:ring-2 focus:ring-[#29904C]/10"
                            />
                        </div>
                    </div>

                    <div className="mt-5 space-y-4">
                        {donations.map((donation) => (
                            <div
                                key={donation.id}
                                className="group rounded-2xl border border-[#E5EDE3] bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#C9DFC4] hover:shadow-md sm:p-5 lg:p-6"
                            >
                                <div>
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="text-sm font-bold text-[#183B2A]">
                                                {donation.id}
                                            </span>

                                            <StatusBadge status={donation.status} />
                                        </div>

                                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#829184]">
                                            <CalendarDays size={14} />
                                            {donation.date}
                                        </span>
                                    </div>

                                    <div className="mt-4">
                                        <h3 className="text-lg font-bold text-[#183B2A]">
                                            {donation.campaign}
                                        </h3>

                                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#647568]">
                                            <span>Donor: {donation.donor}</span>
                                            <span className="hidden text-[#C1CBBE] sm:inline">•</span>
                                            <span className="text-xs text-[#829184]">
                                                {donation.email}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="mt-4 flex flex-wrap gap-2">
                                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F1F7ED] px-3 py-1.5 text-xs font-semibold text-[#166534]">
                                            {donation.type === "FUND" ? (
                                                <Wallet size={14} />
                                            ) : (
                                                <Package size={14} />
                                            )}

                                            {donation.type === "FUND"
                                                ? "Fund Donation"
                                                : "Item Donation"}
                                        </span>
                                    </div>

                                    {donation.type === "FUND" ? (
                                        <div className="mt-5 grid grid-cols-1 gap-4 rounded-xl border border-[#E5EDE3] bg-[#F4F8F0] p-4 sm:grid-cols-2 sm:p-5">
                                            <div>
                                                <p className="text-xs font-medium text-[#647568]">
                                                    Donation Amount
                                                </p>

                                                <p className="mt-1 text-2xl font-bold text-[#166534]">
                                                    {donation.amount}
                                                </p>
                                            </div>

                                            <div className="sm:text-right">
                                                <p className="text-xs font-medium text-[#647568] sm:mb-1">
                                                    Payment Status
                                                </p>
                                                <StatusBadge status={donation.paymentStatus!} />
                                            </div>

                                            <div className="border-t border-[#DDE7D9] pt-3 sm:col-span-2">
                                                <p className="text-xs text-[#647568]">
                                                    Transaction ID
                                                </p>

                                                <p className="mt-1 break-all text-sm font-medium text-[#526B56]">
                                                    {donation.transactionId}
                                                </p>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="mt-5 rounded-xl border border-[#E5EDE3] bg-[#F4F8F0] p-4 sm:p-5">
                                            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#647568]">
                                                Donated Items
                                            </p>

                                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                                {donation.items?.map((item) => (
                                                    <div
                                                        key={item.name}
                                                        className="flex items-center justify-between gap-3 rounded-xl border border-[#E5EDE3] bg-white p-3"
                                                    >
                                                        <div>
                                                            <p className="text-sm font-semibold text-[#183B2A]">
                                                                {item.name}
                                                            </p>

                                                            <p className="mt-1 text-xs text-[#647568]">
                                                                {item.quantity} {item.unit}
                                                            </p>
                                                        </div>

                                                        <div className="flex shrink-0 items-center gap-2">
                                                            <span className="rounded-lg bg-[#F1F7ED] px-3 py-1.5 text-xs font-semibold text-[#166534]">
                                                                {item.condition}
                                                            </span>

                                                            <Package
                                                                size={18}
                                                                className="text-[#29904C]"
                                                            />
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="mt-5 flex flex-col gap-3 border-t border-[#E8EDE4] pt-4 sm:flex-row sm:items-center sm:justify-between">
                                    <p className="text-xs text-[#829184]">
                                        Donation reference: {donation.id}
                                    </p>

                                    <div className="flex flex-col gap-2 sm:flex-row">
                                        <button
                                            disabled
                                            className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-[#DDE7D9] bg-white px-4 py-2.5 text-sm font-semibold text-[#166534] opacity-50"
                                        >
                                            <Eye size={16} />
                                            View Details
                                        </button>

                                        <button
                                            disabled
                                            className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-[#166534] px-4 py-2.5 text-sm font-semibold text-white opacity-50"
                                        >
                                            <CheckCircle2 size={16} />
                                            Verify Donation
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <p className="mt-5 text-center text-xs text-[#829184]">
                        Showing dummy donation records for UI development.
                    </p>
                </div>
            </div>
        </main>
    );
}