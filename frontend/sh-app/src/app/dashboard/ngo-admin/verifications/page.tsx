import {
    AlertCircle,
    CalendarDays,
    CheckCircle2,
    Clock3,
    Layers3,
    Package,
    Search,
    Wallet,
    XCircle,
} from "lucide-react";

const pendingVerifications = [
    {
        id: "SH-DON-2026-001",
        donor: "Rahul Sharma",
        campaign: "Education for Every Child",
        type: "FUND",
        amount: "NPR 5,000",
        transactionId: "TXN-ES-20261201-001",
        paymentStatus: "SUCCESS",
        date: "Dec 08, 2026",
        message: "Payment completed successfully. Awaiting NGO confirmation.",
    },
    {
        id: "SH-DON-2026-002",
        donor: "Anonymous Donor",
        campaign: "Winter Relief Program",
        type: "ITEM",
        date: "Dec 07, 2026",
        message: "Physical items are awaiting receipt verification.",
        items: [
            { name: "Blankets", quantity: 10, unit: "pieces", condition: "NEW" },
            { name: "Warm Jackets", quantity: 5, unit: "pieces", condition: "USED" },
        ],
    },
    {
        id: "SH-DON-2026-004",
        donor: "Aarav Karki",
        campaign: "Education for Every Child",
        type: "ITEM",
        date: "Dec 05, 2026",
        message: "Physical items are awaiting receipt verification.",
        items: [
            { name: "School Bags", quantity: 8, unit: "pieces", condition: "NEW" },
        ],
    },
    {
        id: "SH-DON-2026-005",
        donor: "Nisha Rai",
        campaign: "Food for Families",
        type: "FUND",
        amount: "NPR 1,000",
        transactionId: "TXN-ES-20261204-005",
        paymentStatus: "SUCCESS",
        date: "Dec 04, 2026",
        message: "Payment completed successfully. Awaiting NGO confirmation.",
    },
];

export default function DonationVerificationsPage() {
    return (
        <main className="min-h-screen w-full bg-[#FFFCF6] px-1.5 py-3 sm:px-2.5 sm:py-4 lg:px-3 xl:px-4 2xl:px-5">
            <div className="mx-auto w-full max-w-[1600px] space-y-6">
                <div className="rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm sm:p-7 lg:p-8">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                        <div className="min-w-0">
                            <h1 className="text-3xl font-bold tracking-tight text-[#183B2A] sm:text-4xl">
                                Donation Verification
                            </h1>

                            <p className="mt-2 text-sm text-[#647568] sm:text-base">
                                Review pending donations and confirm their receipt.
                            </p>
                        </div>

                        <div className="flex items-center gap-3 rounded-xl border border-[#D8E8D4] bg-[#F5F9F2] px-5 py-3.5">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E5F2E1] text-[#166534]">
                                <Layers3 size={19} />
                            </div>

                            <div>
                                <p className="text-xl font-bold leading-6 text-[#183B2A]">
                                    {pendingVerifications.length.toLocaleString("en-NP")}
                                </p>
                                <p className="mt-0.5 whitespace-nowrap text-xs text-[#647568]">
                                    Total donations
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    {[
                        { label: "Pending Verification", value: "4", icon: Clock3 },
                        { label: "Fund Donations", value: "2", icon: Wallet },
                        { label: "Item Donations", value: "2", icon: Package },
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

                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 shadow-sm sm:p-5">
                    <div className="flex items-start gap-3">
                        <AlertCircle
                            className="mt-0.5 shrink-0 text-amber-700"
                            size={20}
                        />

                        <div>
                            <h3 className="text-sm font-bold text-amber-800">
                                Verification required
                            </h3>

                            <p className="mt-1 text-sm leading-relaxed text-amber-700">
                                Confirm successful fund transactions using their payment
                                records. For item donations, verify the physical items and
                                their actual received quantities before confirming.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-[#E5EDE3] bg-white p-4 shadow-sm sm:p-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="text-lg font-bold text-[#183B2A]">
                                Pending Donations
                            </h2>

                            <p className="mt-1 text-sm text-[#829184]">
                                Donations that require NGO confirmation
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
                        {pendingVerifications.map((donation) => (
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

                                            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                                                <Clock3 size={13} />
                                                Pending Verification
                                            </span>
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

                                        <p className="mt-1 text-sm text-[#647568]">
                                            Donor: {donation.donor}
                                        </p>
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

                                    <div className="mt-5 rounded-xl border border-[#E5EDE3] bg-[#F4F8F0] p-4 sm:p-5">
                                        {donation.type === "FUND" ? (
                                            <>
                                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                                    <div>
                                                        <p className="text-xs font-medium text-[#647568]">
                                                            Donation Amount
                                                        </p>

                                                        <p className="mt-1 text-2xl font-bold text-[#166534]">
                                                            {donation.amount}
                                                        </p>
                                                    </div>

                                                    <div className="sm:text-right">
                                                        <p className="mb-1 text-xs font-medium text-[#647568]">
                                                            Payment Status
                                                        </p>

                                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                                                            <CheckCircle2 size={13} />
                                                            Payment Successful
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="mt-4 border-t border-[#DDE7D9] pt-3">
                                                    <p className="text-xs text-[#647568]">
                                                        Transaction ID
                                                    </p>

                                                    <p className="mt-1 break-all text-sm font-medium text-[#526B56]">
                                                        {donation.transactionId}
                                                    </p>
                                                </div>

                                                <p className="mt-3 text-sm leading-relaxed text-[#496052]">
                                                    {donation.message}
                                                </p>
                                            </>
                                        ) : (
                                            <>
                                                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#647568]">
                                                    Items to Verify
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
                                                                    Donated: {item.quantity} {item.unit}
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

                                                <p className="mt-4 border-t border-[#DDE7D9] pt-3 text-sm leading-relaxed text-[#496052]">
                                                    {donation.message}
                                                </p>
                                            </>
                                        )}
                                    </div>
                                </div>

                                <div className="mt-5 flex flex-col gap-3 border-t border-[#E8EDE4] pt-4 sm:flex-row sm:items-center sm:justify-between">
                                    <p className="text-xs text-[#829184]">
                                        Donation reference: {donation.id}
                                    </p>

                                    <div className="flex flex-col gap-2 sm:flex-row">
                                        {donation.type === "FUND" ? (
                                            <button
                                                disabled
                                                className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-[#166534] px-4 py-2.5 text-sm font-semibold text-white opacity-50"
                                            >
                                                <CheckCircle2 size={16} />
                                                Accept Fund
                                            </button>
                                        ) : (
                                            <>
                                                <button
                                                    disabled
                                                    className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-[#166534] px-4 py-2.5 text-sm font-semibold text-white opacity-50"
                                                >
                                                    <CheckCircle2 size={16} />
                                                    Mark Received
                                                </button>

                                                <button
                                                    disabled
                                                    className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-[#E5EDE3] bg-white px-4 py-2.5 text-sm font-semibold text-red-600 opacity-50"
                                                >
                                                    <XCircle size={16} />
                                                    Not Received
                                                </button>

                                                <button
                                                    disabled
                                                    className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-700 opacity-50"
                                                >
                                                    <AlertCircle size={16} />
                                                    Report Damage
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <p className="mt-5 text-center text-xs text-[#829184]">
                        Verification actions are disabled in this dummy-data version.
                    </p>
                </div>
            </div>
        </main>
    );
}