
import Link from "next/link";
import {
    CalendarDays,
    CheckCircle2,
    Clock3,
    History,
    Package,
    Search,
    Wallet,
    XCircle,
} from "lucide-react";

const history = [
    {
        id: "SH-DON-2026-010",
        donor: "Suman Adhikari",
        campaign: "Education for Every Child",
        type: "FUND",
        amount: "NPR 10,000",
        transactionId: "TXN-ES-20261128-010",
        status: "APPROVED",
        date: "Nov 28, 2026",
    },
    {
        id: "SH-DON-2026-011",
        donor: "Priya Shrestha",
        campaign: "Winter Relief Program",
        type: "ITEM",
        status: "VERIFIED",
        date: "Nov 26, 2026",
        items: [
            { name: "Blankets", quantity: 15, unit: "pieces", condition: "NEW" },
            { name: "Sweaters", quantity: 10, unit: "pieces", condition: "USED" },
        ],
    },
    {
        id: "SH-DON-2026-012",
        donor: "Anonymous Donor",
        campaign: "Food for Families",
        type: "FUND",
        amount: "NPR 2,000",
        transactionId: "TXN-ES-20261124-012",
        status: "APPROVED",
        date: "Nov 24, 2026",
    },
    {
        id: "SH-DON-2026-013",
        donor: "Ramesh Bhandari",
        campaign: "Education for Every Child",
        type: "ITEM",
        status: "REJECTED",
        date: "Nov 22, 2026",
        items: [
            { name: "Used Notebooks", quantity: 20, unit: "pieces", condition: "USED" },
        ],
        reason: "Items were not suitable for the campaign requirements.",
    },
    {
        id: "SH-DON-2026-014",
        donor: "Anita Gurung",
        campaign: "Winter Relief Program",
        type: "FUND",
        amount: "NPR 1,500",
        transactionId: "TXN-ES-20261120-014",
        status: "CANCELLED",
        date: "Nov 20, 2026",
        reason: "Donation was cancelled.",
    },
];

function StatusBadge({ status }: { status: string }) {
    const styles: Record<string, string> = {
        APPROVED: "border-green-200 bg-green-50 text-green-700",
        VERIFIED: "border-blue-200 bg-blue-50 text-blue-700",
        REJECTED: "border-red-200 bg-red-50 text-red-700",
        CANCELLED: "border-gray-200 bg-gray-100 text-gray-600",
    };

    const labels: Record<string, string> = {
        APPROVED: "Approved",
        VERIFIED: "Verified",
        REJECTED: "Rejected",
        CANCELLED: "Cancelled",
    };

    return (
        <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${styles[status]}`}>
            {status === "APPROVED" || status === "VERIFIED" ? (
                <CheckCircle2 size={13} />
            ) : (
                <XCircle size={13} />
            )}
            {labels[status]}
        </span>
    );
}

export default function DonationHistoryPage() {
    return (
        <main className="min-h-screen bg-[#FFFCF6] px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#29904C]">
                            <History size={17} />
                            NGO Dashboard
                        </div>
                        <h1 className="text-2xl font-bold text-[#183B2A] sm:text-3xl">
                            Donation History
                        </h1>
                        <p className="mt-2 text-sm text-[#647568]">
                            Review completed, approved, rejected, and cancelled donations.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Link href="/dashboard/ngo/donations" className="rounded-xl border border-[#E5EDE3] bg-white px-4 py-2.5 text-sm font-semibold text-[#496052] hover:bg-[#F4F8F0]">
                            Donations
                        </Link>
                        <Link href="/dashboard/ngo/verifications" className="rounded-xl border border-[#E5EDE3] bg-white px-4 py-2.5 text-sm font-semibold text-[#496052] hover:bg-[#F4F8F0]">
                            Verification
                        </Link>
                        <Link href="/dashboard/ngo/history" className="rounded-xl bg-[#166534] px-4 py-2.5 text-sm font-semibold text-white">
                            History
                        </Link>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                        { label: "Total Closed Records", value: "18", icon: History },
                        { label: "Approved Donations", value: "12", icon: CheckCircle2 },
                        { label: "Rejected Donations", value: "4", icon: XCircle },
                        { label: "Cancelled Donations", value: "2", icon: Clock3 },
                    ].map((item) => (
                        <div key={item.label} className="rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm">
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-[#647568]">{item.label}</p>
                                <div className="rounded-xl bg-[#E5F2E1] p-2.5 text-[#166534]">
                                    <item.icon size={20} />
                                </div>
                            </div>
                            <p className="mt-4 text-2xl font-bold text-[#183B2A]">{item.value}</p>
                        </div>
                    ))}
                </div>

                <div className="rounded-2xl border border-[#E5EDE3] bg-white p-4 shadow-sm sm:p-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="text-lg font-bold text-[#183B2A]">Completed Donation Records</h2>
                            <p className="mt-1 text-sm text-[#829184]">
                                Only closed donation records are displayed here
                            </p>
                        </div>
                        <div className="relative w-full sm:max-w-xs">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#829184]" size={18} />
                            <input
                                type="text"
                                placeholder="Search history..."
                                className="w-full rounded-xl border border-[#E5EDE3] bg-[#FFFCF6] py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#29904C]"
                            />
                        </div>
                    </div>

                    <div className="mt-5 space-y-4">
                        {history.map((donation) => (
                            <div key={donation.id} className="rounded-2xl border border-[#E5EDE3] p-4 sm:p-5">
                                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="text-sm font-bold text-[#183B2A]">{donation.id}</span>
                                            <StatusBadge status={donation.status} />
                                        </div>

                                        <h3 className="mt-3 text-base font-bold text-[#183B2A]">{donation.campaign}</h3>
                                        <p className="mt-1 text-sm text-[#647568]">Donor: {donation.donor}</p>

                                        <div className="mt-4 flex flex-wrap gap-2">
                                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F1F7ED] px-3 py-1.5 text-xs font-semibold text-[#166534]">
                                                {donation.type === "FUND" ? <Wallet size={14} /> : <Package size={14} />}
                                                {donation.type === "FUND" ? "Fund Donation" : "Item Donation"}
                                            </span>
                                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F7F8F5] px-3 py-1.5 text-xs text-[#647568]">
                                                <CalendarDays size={14} />
                                                {donation.date}
                                            </span>
                                        </div>

                                        {donation.type === "FUND" ? (
                                            <div className="mt-4 rounded-xl bg-[#F4F8F0] p-4">
                                                <p className="text-xs text-[#647568]">Donation Amount</p>
                                                <p className="mt-1 text-xl font-bold text-[#166534]">{donation.amount}</p>
                                                <p className="mt-3 break-all text-xs text-[#647568]">
                                                    Transaction ID: {donation.transactionId}
                                                </p>
                                            </div>
                                        ) : (
                                            <div className="mt-4 space-y-2">
                                                {donation.items?.map((item) => (
                                                    <div key={item.name} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F4F8F0] p-3">
                                                        <div>
                                                            <p className="text-sm font-semibold text-[#183B2A]">{item.name}</p>
                                                            <p className="text-xs text-[#647568]">
                                                                {item.quantity} {item.unit} · {item.condition}
                                                            </p>
                                                        </div>
                                                        <Package size={18} className="text-[#29904C]" />
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {"reason" in donation && donation.reason && (
                                            <div className="mt-3 rounded-xl border border-red-100 bg-red-50 p-3">
                                                <p className="text-xs font-semibold text-red-700">Reason</p>
                                                <p className="mt-1 text-sm text-red-600">{donation.reason}</p>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex shrink-0 flex-wrap gap-2 lg:w-40 lg:flex-col">
                                        <button disabled className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-[#E5EDE3] px-4 py-2.5 text-sm font-semibold text-[#166534] opacity-50">
                                            <History size={16} />
                                            View Record
                                        </button>
                                        <button disabled className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-[#E5EDE3] px-4 py-2.5 text-sm font-semibold text-[#166534] opacity-50">
                                            <CheckCircle2 size={16} />
                                            View Verification
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <p className="mt-5 text-center text-xs text-[#829184]">
                        Showing dummy completed and closed donation records.
                    </p>
                </div>
            </div>
        </main>
    );
}
