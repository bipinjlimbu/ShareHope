import {
    CalendarDays,
    CheckCircle2,
    Clock3,
    History,
    Layers3,
    Package,
    Search,
    Wallet,
    XCircle,
    Eye,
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
        <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold ${styles[status]}`}>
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
        <main className="min-h-screen w-full bg-[#FFFCF6] px-1.5 py-3 sm:px-2.5 sm:py-4 lg:px-3 xl:px-4 2xl:px-5">
            <div className="mx-auto w-full max-w-[1600px] space-y-6">
                <div className="rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm sm:p-7 lg:p-8">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                        <div className="min-w-0">
                            <h1 className="text-3xl font-bold tracking-tight text-[#183B2A] sm:text-4xl">
                                Donation History
                            </h1>

                            <p className="mt-2 text-sm text-[#647568] sm:text-base">
                                Review completed, approved, rejected, and cancelled donations.
                            </p>
                        </div>

                        <div className="flex items-center gap-3 rounded-xl border border-[#D8E8D4] bg-[#F5F9F2] px-5 py-3.5">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E5F2E1] text-[#166534]">
                                <Layers3 size={19} />
                            </div>

                            <div>
                                <p className="text-xl font-bold leading-6 text-[#183B2A]">
                                    {history.length.toLocaleString("en-NP")}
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
                        { label: "Total Closed Records", value: "18", icon: History },
                        { label: "Approved Donations", value: "12", icon: CheckCircle2 },
                        { label: "Rejected Donations", value: "4", icon: XCircle },
                        { label: "Cancelled Donations", value: "2", icon: Clock3 },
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
                                Completed Donation Records
                            </h2>

                            <p className="mt-1 text-sm text-[#829184]">
                                Only closed donation records are displayed here
                            </p>
                        </div>

                        <div className="relative w-full sm:max-w-xs">
                            <Search
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#829184]"
                                size={18}
                            />

                            <input
                                type="text"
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
                                {history.map((donation) => (
                                    <tr
                                        key={donation.id}
                                        className="transition hover:bg-[#FAFCF8]"
                                    >
                                        <td className="px-4 py-4">
                                            <span className="whitespace-nowrap text-sm font-semibold text-[#183B2A]">
                                                {donation.id}
                                            </span>
                                        </td>

                                        <td className="px-4 py-4">
                                            <span className="whitespace-nowrap text-sm font-medium text-[#526B56]">
                                                {donation.donor}
                                            </span>
                                        </td>

                                        <td className="max-w-[200px] px-4 py-4">
                                            <span className="text-sm font-medium leading-5 text-[#183B2A]">
                                                {donation.campaign}
                                            </span>
                                        </td>

                                        <td className="px-4 py-4">
                                            <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#F1F7ED] px-3 py-1.5 text-xs font-semibold text-[#166534]">
                                                {donation.type === "FUND" ? (
                                                    <Wallet size={14} />
                                                ) : (
                                                    <Package size={14} />
                                                )}
                                                {donation.type === "FUND" ? "Fund" : "Item"}
                                            </span>
                                        </td>

                                        <td className="max-w-[230px] px-4 py-4">
                                            {donation.type === "FUND" ? (
                                                <div>
                                                    <p className="whitespace-nowrap text-sm font-semibold text-[#166534]">
                                                        {donation.amount}
                                                    </p>
                                                    <p className="mt-1 max-w-[200px] truncate text-xs text-[#829184]">
                                                        {donation.transactionId}
                                                    </p>
                                                </div>
                                            ) : (
                                                <div className="space-y-1">
                                                    {donation.items?.map((item) => (
                                                        <p
                                                            key={item.name}
                                                            className="text-sm text-[#526B56]"
                                                        >
                                                            {item.name}
                                                            <span className="ml-1 text-xs text-[#829184]">
                                                                ({item.quantity} {item.unit})
                                                            </span>
                                                        </p>
                                                    ))}
                                                </div>
                                            )}
                                        </td>

                                        <td className="px-4 py-4">
                                            <div className="space-y-1.5">
                                                <StatusBadge status={donation.status} />
                                                {"reason" in donation && donation.reason && (
                                                    <p className="max-w-[180px] text-xs leading-4 text-red-600">
                                                        {donation.reason}
                                                    </p>
                                                )}
                                            </div>
                                        </td>

                                        <td className="px-4 py-4">
                                            <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm text-[#647568]">
                                                <CalendarDays size={14} className="shrink-0 text-[#829184]" />
                                                {donation.date}
                                            </span>
                                        </td>

                                        <td className="px-4 py-4">
                                            <button
                                                disabled
                                                className="inline-flex cursor-not-allowed items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#166534] px-3.5 py-2.5 text-xs font-semibold text-white opacity-50"
                                            >
                                                <Eye size={15} />
                                                View Details
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="mt-4 flex flex-col gap-2 text-xs text-[#829184] sm:flex-row sm:items-center sm:justify-between">
                        <p>
                            Showing {history.length} dummy completed and closed donation records.
                        </p>
                        <p>
                            Scroll horizontally to view all columns.
                        </p>
                    </div>
                </div>
            </div>
        </main>
    );
}
