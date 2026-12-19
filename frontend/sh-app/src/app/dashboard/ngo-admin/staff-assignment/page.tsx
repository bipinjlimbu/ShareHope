"use client";

import { useEffect, useMemo, useState } from "react";

import {
    CalendarDays,
    CheckCircle2,
    Clock3,
    Package,
    Search,
    UserRound,
    ClipboardList,
    X,
} from "lucide-react";

import type {
    Donation,
    DonationItem,
    DonationItemList,
} from "@/types/donation";

import {
    getDonations,
    getDonationItems,
} from "@/services/donationService";

import { getNGOByUser } from "@/services/ngoService";
import { getProfile } from "@/services/profileService";

import DonationDetailsModal from "@/components/dashboard/DonationDetailsModal";
import NGOStaffAssignmentUsersListModal from "@/components/ngo-admin/NGOStaffAssignmentUsersListModal";
import NGOStaffAssignmentSkeleton from "@/components/skeleton/ngo-admin/NGOStaffAssignmentSkeleton";

interface ItemDelivery {
    id: number;
    donation_id: number;
    reference_number: string;
    campaign: string;
    donor_name: string;
    is_anonymous: boolean;
    item_name: string;
    quantity: number;
    unit: string;
    condition: "NEW" | "USED";
    description: string;
    is_assigned: boolean;
    created_at: string;
    status: Donation["status"];
    donation: Donation;
    donationItems: DonationItemList;
}

type ConditionFilter = "ALL" | "NEW" | "USED";

function getCampaignNGOId(donation: Donation): number | undefined {
    const campaignNGO = donation.campaign?.ngo as
        | number
        | { id?: number }
        | undefined;

    return typeof campaignNGO === "number"
        ? campaignNGO
        : campaignNGO?.id;
}

function formatDate(value: string): string {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Unknown date";
    }

    return new Intl.DateTimeFormat("en-NP", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Kathmandu",
    }).format(date);
}

function SummaryCard({
    title,
    value,
    description,
    icon: Icon,
}: {
    title: string;
    value: number;
    description: string;
    icon: typeof Package;
}) {
    return (
        <div className="group rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C9DFC4] hover:shadow-md sm:p-6">
            <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                    <p className="text-sm font-medium text-[#647568]">
                        {title}
                    </p>

                    <p className="mt-3 text-3xl font-bold tracking-tight text-[#183B2A] sm:text-4xl">
                        {value.toLocaleString("en-NP")}
                    </p>
                </div>

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E5F2E1] text-[#166534] transition-colors group-hover:bg-[#D8EBD3]">
                    <Icon size={21} />
                </div>
            </div>

            <p className="mt-4 text-xs leading-5 text-[#647568]">
                {description}
            </p>
        </div>
    );
}

export default function ItemDeliveriesPage() {
    const [deliveries, setDeliveries] = useState<ItemDelivery[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [searchQuery, setSearchQuery] = useState("");
    const [conditionFilter, setConditionFilter] =
        useState<ConditionFilter>("ALL");

    const [selectedDonation, setSelectedDonation] =
        useState<Donation | null>(null);

    const [selectedItems, setSelectedItems] =
        useState<DonationItemList>([]);

    const [assignmentDonation, setAssignmentDonation] =
        useState<Donation | null>(null);

    useEffect(() => {
        let isMounted = true;

        async function fetchItemDeliveries() {
            try {
                setLoading(true);
                setError("");

                const profile = await getProfile();

                if (!profile.user) {
                    throw new Error("User profile not found.");
                }

                const ngo = await getNGOByUser();

                if (typeof ngo.id !== "number") {
                    throw new Error("NGO information not found.");
                }

                const data = await getDonations();

                const submittedItemDonations = data.filter(
                    (donation) =>
                        donation.donation_type === "ITEM" &&
                        donation.status === "SUBMITTED" &&
                        getCampaignNGOId(donation) === ngo.id
                );

                const itemResults = await Promise.all(
                    submittedItemDonations.map(async (donation) => {
                        const items = await getDonationItems(donation.id);

                        return items.map((item: DonationItem) => ({
                            id: item.id,
                            donation_id: donation.id,
                            reference_number: donation.reference_number,
                            campaign: donation.campaign.title,
                            donor_name: donation.is_anonymous
                                ? "Anonymous Donor"
                                : donation.donor_name || "Unknown Donor",
                            is_anonymous: donation.is_anonymous,
                            item_name: item.item_name,
                            quantity: item.quantity,
                            unit: item.unit,
                            condition: item.condition,
                            description: item.description,
                            is_assigned: item.is_assigned,
                            created_at: donation.created_at,
                            status: donation.status,
                            donation,
                            donationItems: items,
                        }));
                    })
                );

                if (isMounted) {
                    setDeliveries(itemResults.flat());
                }
            } catch {
                if (isMounted) {
                    setError(
                        "Failed to load staff assignments. Please try again."
                    );
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        }

        fetchItemDeliveries();

        return () => {
            isMounted = false;
        };
    }, []);

    const totalItems = deliveries.reduce(
        (total, delivery) => total + delivery.quantity,
        0
    );

    const nonReceivedDonationCount = new Set(
        deliveries
            .filter((delivery) => delivery.donation.status !== "RECEIVED")
            .map((delivery) => delivery.donation_id)
    ).size;

    const pendingAssignmentCount = new Set(
        deliveries
            .filter((delivery) => !delivery.is_assigned)
            .map((delivery) => delivery.donation_id)
    ).size;

    const filteredDeliveries = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        return deliveries.filter((delivery) => {
            const matchesCondition =
                conditionFilter === "ALL" ||
                delivery.condition === conditionFilter;

            const searchableText = [
                delivery.item_name,
                delivery.campaign,
                delivery.reference_number,
                delivery.donor_name,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            return matchesCondition && searchableText.includes(query);
        });
    }, [deliveries, searchQuery, conditionFilter]);

    if (loading) {
        return <NGOStaffAssignmentSkeleton />;
    }

    return (
        <>
            <main className="min-h-screen w-full bg-[#FFFCF6] px-1.5 py-3 sm:px-2.5 sm:py-4 lg:px-3 xl:px-4 2xl:px-5">
                <div className="mx-auto w-full max-w-[1600px]">
                    <header className="mb-8 flex flex-col justify-between gap-5 rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-7 lg:p-8">
                        <div className="min-w-0 flex-1">
                            <h1 className="text-3xl font-bold tracking-tight text-[#183B2A] sm:text-4xl">
                                Staff Assignment
                            </h1>

                            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#647568] sm:text-base">
                                Manage submitted physical donations, review
                                their details, and assign NGO staff to handle
                                their collection and receiving process.
                            </p>
                        </div>

                        <div className="flex items-center gap-3 rounded-xl border border-[#D8E8D4] bg-[#F5F9F2] px-5 py-3.5">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E5F2E1] text-[#166534]">
                                <Package size={19} />
                            </div>

                            <div>
                                <p className="text-xl font-bold leading-6 text-[#183B2A]">
                                    {pendingAssignmentCount.toLocaleString(
                                        "en-NP"
                                    )}
                                </p>
                                <p className="mt-0.5 whitespace-nowrap text-xs text-[#647568]">
                                    Pending assignments
                                </p>
                            </div>
                        </div>
                    </header>

                    <section
                        aria-label="Staff assignment statistics"
                        className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-3"
                    >
                        <SummaryCard
                            title="Non-Received Donations"
                            value={nonReceivedDonationCount}
                            description="Donations that have not yet been marked as received"
                            icon={ClipboardList}
                        />

                        <SummaryCard
                            title="Pending Assignment"
                            value={pendingAssignmentCount}
                            description="Donations with items still awaiting staff assignment"
                            icon={Clock3}
                        />

                        <SummaryCard
                            title="Total Items"
                            value={totalItems}
                            description="Total quantity across submitted item donations"
                            icon={Package}
                        />
                    </section>

                    <section className="mb-7 rounded-2xl border border-[#E5EDE3] bg-white p-4 shadow-sm sm:p-5">
                        <div className="flex flex-col gap-3 xl:flex-row">
                            <div className="relative min-w-0 flex-1">
                                <Search
                                    size={19}
                                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#829184]"
                                />

                                <input
                                    type="search"
                                    value={searchQuery}
                                    onChange={(event) =>
                                        setSearchQuery(event.target.value)
                                    }
                                    placeholder="Search item, campaign, donor or reference..."
                                    aria-label="Search staff assignments"
                                    className="h-12 w-full rounded-xl border border-[#DDE7D9] bg-[#FFFCF6] pl-11 pr-10 text-sm text-[#183B2A] outline-none transition placeholder:text-[#91A092] focus:border-[#35A45C] focus:ring-4 focus:ring-[#35A45C]/10"
                                />

                                {searchQuery && (
                                    <button
                                        type="button"
                                        onClick={() => setSearchQuery("")}
                                        aria-label="Clear search"
                                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#647568] transition hover:bg-[#E5F2E1]"
                                    >
                                        <X size={16} />
                                    </button>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:w-auto">
                                <select
                                    value={conditionFilter}
                                    onChange={(event) =>
                                        setConditionFilter(
                                            event.target.value as ConditionFilter
                                        )
                                    }
                                    aria-label="Filter assignments by item condition"
                                    className="h-12 min-w-0 rounded-xl border border-[#DDE7D9] bg-white px-4 text-sm text-[#183B2A] outline-none transition focus:border-[#35A45C] focus:ring-4 focus:ring-[#35A45C]/10"
                                >
                                    <option value="ALL">All conditions</option>
                                    <option value="NEW">New</option>
                                    <option value="USED">Used</option>
                                </select>
                            </div>
                        </div>
                    </section>

                    <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                        <div className="min-w-0">
                            <h2 className="text-xl font-bold text-[#183B2A]">
                                Staff Assignments
                            </h2>

                            <p className="mt-1 text-sm text-[#647568]">
                                Showing{" "}
                                {filteredDeliveries.length.toLocaleString(
                                    "en-NP"
                                )}{" "}
                                of{" "}
                                {deliveries.length.toLocaleString("en-NP")}{" "}
                                items
                            </p>
                        </div>

                        {(searchQuery || conditionFilter !== "ALL") && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearchQuery("");
                                    setConditionFilter("ALL");
                                }}
                                className="inline-flex items-center gap-2 self-start rounded-xl border border-[#DDE7D9] bg-white px-4 py-2.5 text-sm font-semibold text-[#526B56] transition hover:bg-[#F1F7ED] sm:self-auto"
                            >
                                <X size={15} />
                                Clear filters
                            </button>
                        )}
                    </div>

                    {error ? (
                        <section className="rounded-2xl border border-dashed border-[#D5E3D0] bg-white px-6 py-16 text-center">
                            <h3 className="text-lg font-bold text-[#183B2A]">
                                Unable to load staff assignments
                            </h3>

                            <p className="mt-2 text-sm text-red-600">
                                {error}
                            </p>
                        </section>
                    ) : filteredDeliveries.length === 0 ? (
                        <section className="rounded-2xl border border-dashed border-[#D5E3D0] bg-white px-6 py-16 text-center">
                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E5F2E1] text-[#166534]">
                                <Search size={25} />
                            </div>

                            <h3 className="mt-4 text-lg font-bold text-[#183B2A]">
                                {deliveries.length === 0
                                    ? "No staff assignments available"
                                    : "No matching staff assignments"}
                            </h3>

                            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#647568]">
                                {deliveries.length === 0
                                    ? "Submitted physical donations will appear here when records are available."
                                    : "Try a different search term or change your condition filter."}
                            </p>

                            {(searchQuery || conditionFilter !== "ALL") && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchQuery("");
                                        setConditionFilter("ALL");
                                    }}
                                    className="mt-5 rounded-xl bg-[#166534] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#124D29]"
                                >
                                    Reset filters
                                </button>
                            )}
                        </section>
                    ) : (
                        <section
                            aria-label="Staff assignments"
                            className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-2 lg:gap-6 2xl:gap-7"
                        >
                            {filteredDeliveries.map((delivery) => (
                                <article
                                    key={`${delivery.donation_id}-${delivery.id}`}
                                    className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#E5EDE3] bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C9DFC4] hover:shadow-md"
                                >
                                    <div className="flex items-start justify-between gap-3 border-b border-[#EEF2EA] px-5 py-4 sm:px-6">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E5F2E1] text-[#166534]">
                                                <Package size={21} />
                                            </div>

                                            <div className="min-w-0">
                                                <h3 className="truncate font-bold text-[#183B2A]">
                                                    {delivery.item_name}
                                                </h3>

                                                <p className="mt-0.5 text-xs text-[#89978B]">
                                                    #{delivery.reference_number}
                                                </p>
                                            </div>
                                        </div>

                                        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#FFF4DE] px-3 py-1.5 text-xs font-semibold text-[#A66A13]">
                                            <Clock3 size={13} />
                                            Submitted
                                        </span>
                                    </div>

                                    <div className="flex flex-1 flex-col p-5 sm:px-6 sm:py-5">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <p className="text-xs font-medium text-[#89978B]">
                                                    Quantity
                                                </p>

                                                <p className="mt-1 text-sm font-semibold text-[#183B2A]">
                                                    {delivery.quantity}{" "}
                                                    {delivery.unit}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs font-medium text-[#89978B]">
                                                    Condition
                                                </p>

                                                <span
                                                    className={`mt-1 inline-flex rounded-md px-2.5 py-1 text-xs font-semibold ${delivery.condition ===
                                                        "NEW"
                                                        ? "bg-[#E5F2E1] text-[#166534]"
                                                        : "bg-[#F0F0E9] text-[#77734C]"
                                                        }`}
                                                >
                                                    {delivery.condition ===
                                                        "NEW"
                                                        ? "New"
                                                        : "Used"}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="mt-4 rounded-xl bg-[#F8FAF5] p-3.5">
                                            <p className="mb-1 text-xs font-medium text-[#89978B]">
                                                Campaign
                                            </p>

                                            <p className="text-sm font-semibold text-[#183B2A]">
                                                {delivery.campaign}
                                            </p>
                                        </div>

                                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                                            <div className="flex items-center gap-2">
                                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E5F2E1] text-[#166534]">
                                                    <UserRound size={15} />
                                                </div>

                                                <div>
                                                    <p className="text-[11px] text-[#89978B]">
                                                        Donated By
                                                    </p>

                                                    <p className="text-sm font-medium text-[#183B2A]">
                                                        {delivery.is_anonymous
                                                            ? "Anonymous Donor"
                                                            : delivery.donor_name}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-1.5 text-xs text-[#89978B]">
                                                <CalendarDays size={14} />
                                                {formatDate(
                                                    delivery.created_at
                                                )}
                                            </div>
                                        </div>

                                        <div className="mt-auto grid grid-cols-2 gap-3 border-t border-[#EEF2EA] pt-4">
                                            {delivery.is_assigned ? (
                                                <button
                                                    type="button"
                                                    disabled
                                                    className="flex cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-[#E5F2E1] px-3 py-3 text-sm font-semibold text-[#166534]"
                                                >
                                                    <CheckCircle2 size={17} />
                                                    Assigned
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setAssignmentDonation(
                                                            delivery.donation
                                                        )
                                                    }
                                                    className="flex items-center justify-center gap-2 rounded-xl bg-[#166534] px-3 py-3 text-sm font-semibold text-white transition hover:bg-[#124D29]"
                                                >
                                                    Assign Staff
                                                </button>
                                            )}

                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSelectedDonation(
                                                        delivery.donation
                                                    );
                                                    setSelectedItems(
                                                        delivery.donationItems
                                                    );
                                                }}
                                                className="flex items-center justify-center gap-2 rounded-xl border border-[#DCEBDD] bg-white px-3 py-3 text-sm font-semibold text-[#166534] transition hover:bg-[#F1F7ED]"
                                            >
                                                View Details
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </section>
                    )}

                    <p className="mt-8 text-center text-xs leading-5 text-[#829184]">
                        Review submitted physical donations and manage their
                        staff assignment and receiving process.
                    </p>
                </div>
            </main>

            {selectedDonation && (
                <DonationDetailsModal
                    donation={selectedDonation}
                    payments={[]}
                    items={selectedItems}
                    onClose={() => {
                        setSelectedDonation(null);
                        setSelectedItems([]);
                    }}
                />
            )}

            {assignmentDonation && (
                <NGOStaffAssignmentUsersListModal
                    donationId={assignmentDonation.id}
                    referenceNumber={assignmentDonation.reference_number}
                    onAssigned={() => {
                        setDeliveries((previousDeliveries) =>
                            previousDeliveries.map((delivery) =>
                                delivery.donation_id === assignmentDonation.id
                                    ? { ...delivery, is_assigned: true }
                                    : delivery
                            )
                        );

                        setAssignmentDonation(null);
                    }}
                    onClose={() => setAssignmentDonation(null)}
                />
            )}
        </>
    );
}