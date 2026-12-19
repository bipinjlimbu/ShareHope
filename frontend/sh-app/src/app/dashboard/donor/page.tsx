"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
    Activity,
    ArrowRight,
    CalendarDays,
    CheckCircle2,
    Clock3,
    Gift,
    HandHeart,
    Heart,
    History,
    Package,
    ShieldCheck,
    TrendingUp,
    Wallet,
    Users,
} from "lucide-react";

const demoDonations = [
    {
        id: 1,
        reference: "a12f9c21-7b34-4d20-9f18-000000001052",
        campaign: "Community Food Support",
        ngo: "Helping Hands Nepal",
        type: "FUND",
        amount: 5000,
        currency: "NPR",
        status: "APPROVED",
        donatedAt: "2026-12-14T09:30:00Z",
    },
    {
        id: 2,
        reference: "a12f9c21-7b34-4d20-9f18-000000001051",
        campaign: "Winter Relief Program",
        ngo: "Hope Foundation",
        type: "ITEM",
        itemName: "Blankets",
        quantity: 5,
        unit: "pieces",
        status: "RECEIVED",
        donatedAt: "2026-12-13T08:15:00Z",
    },
    {
        id: 3,
        reference: "a12f9c21-7b34-4d20-9f18-000000001050",
        campaign: "Education for Every Child",
        ngo: "Bright Future Nepal",
        type: "FUND",
        amount: 2500,
        currency: "NPR",
        status: "SUBMITTED",
        donatedAt: "2026-12-12T11:00:00Z",
    },
    {
        id: 4,
        reference: "a12f9c21-7b34-4d20-9f18-000000001049",
        campaign: "Community Food Support",
        ngo: "Helping Hands Nepal",
        type: "ITEM",
        itemName: "Rice",
        quantity: 10,
        unit: "kg",
        status: "APPROVED",
        donatedAt: "2026-12-11T10:00:00Z",
    },
];

const demoActivities = [
    {
        id: 1,
        title: "Donation approved",
        description:
            "Your NPR 5,000 donation for Community Food Support was approved.",
        date: "2026-12-14T09:30:00Z",
        type: "APPROVED",
    },
    {
        id: 2,
        title: "Item donation received",
        description:
            "Your 5 Blankets donation was successfully marked as received.",
        date: "2026-12-13T10:45:00Z",
        type: "RECEIVED",
    },
    {
        id: 3,
        title: "New donation submitted",
        description:
            "Your NPR 2,500 donation for Education for Every Child was submitted.",
        date: "2026-12-12T11:00:00Z",
        type: "SUBMITTED",
    },
];

function formatDate(date: string) {
    return new Intl.DateTimeFormat("en-NP", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Kathmandu",
    }).format(new Date(date));
}

function formatDateTime(date: string) {
    return new Intl.DateTimeFormat("en-NP", {
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
        timeZone: "Asia/Kathmandu",
    }).format(new Date(date));
}

function shortReference(reference: string) {
    return `SH-${reference.slice(-4).toUpperCase()}`;
}

function statusLabel(status: string) {
    return status
        .toLowerCase()
        .replaceAll("_", " ")
        .replace(/\b\w/g, (character) => character.toUpperCase());
}

function SectionHeading({
    title,
    description,
    href,
    linkLabel = "View all",
}: {
    title: string;
    description: string;
    href?: string;
    linkLabel?: string;
}) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
                <h3 className="text-base font-bold tracking-tight text-[#183B2A] sm:text-lg">
                    {title}
                </h3>

                <p className="mt-1 text-sm leading-5 text-[#647568]">
                    {description}
                </p>
            </div>

            {href && (
                <Link
                    href={href}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-semibold text-[#166534] transition hover:bg-[#EDF6E9] hover:text-[#14532D]"
                >
                    {linkLabel}
                    <ArrowRight size={16} />
                </Link>
            )}
        </div>
    );
}

export default function DonorDashboardPage() {
    const [isLoading, setIsLoading] = useState(true);
    const [currentDate, setCurrentDate] = useState("");

    useEffect(() => {
        const timer = setTimeout(() => {
            setCurrentDate(
                new Intl.DateTimeFormat("en-NP", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    timeZone: "Asia/Kathmandu",
                }).format(new Date())
            );

            setIsLoading(false);
        }, 500);

        return () => clearTimeout(timer);
    }, []);

    if (isLoading) {
        return (
            <main className="min-h-screen w-full bg-[#FFFCF6] px-4 py-6">
                <div className="mx-auto w-full max-w-[1600px] animate-pulse space-y-6">
                    <div className="h-40 rounded-2xl border border-[#E5EDE3] bg-white" />

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
                        {Array.from({ length: 4 }).map((_, index) => (
                            <div
                                key={index}
                                className="h-36 rounded-2xl border border-[#E5EDE3] bg-white"
                            />
                        ))}
                    </div>

                    <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                        <div className="h-80 rounded-2xl border border-[#E5EDE3] bg-white xl:col-span-2" />
                        <div className="h-80 rounded-2xl border border-[#E5EDE3] bg-white" />
                    </div>

                    <div className="h-96 rounded-2xl border border-[#E5EDE3] bg-white" />
                </div>
            </main>
        );
    }

    const approvedDonations = demoDonations.filter(
        (donation) => donation.status === "APPROVED"
    );

    const pendingDonations = demoDonations.filter(
        (donation) =>
            donation.status === "SUBMITTED" ||
            donation.status === "RECEIVED"
    );

    const fundDonations = demoDonations.filter(
        (donation) => donation.type === "FUND"
    );

    const itemDonations = demoDonations.filter(
        (donation) => donation.type === "ITEM"
    );

    const totalFundAmount = fundDonations.reduce(
        (total, donation) => total + (donation.amount || 0),
        0
    );

    const totalItemQuantity = itemDonations.reduce(
        (total, donation) => total + (donation.quantity || 0),
        0
    );

    const stats = [
        {
            title: "Total Donations",
            value: demoDonations.length.toLocaleString("en-NP"),
            description: "All your submitted contributions",
            icon: HandHeart,
            iconStyle: "bg-[#E5F2E1] text-[#166534]",
        },
        {
            title: "Fund Contributions",
            value: `NPR ${totalFundAmount.toLocaleString("en-NP")}`,
            description: "Total amount contributed",
            icon: Wallet,
            iconStyle: "bg-[#E6F2E6] text-[#27824B]",
        },
        {
            title: "Item Donations",
            value: itemDonations.length.toLocaleString("en-NP"),
            description: `${totalItemQuantity.toLocaleString("en-NP")} total items contributed`,
            icon: Package,
            iconStyle: "bg-[#F1EAF8] text-[#76539A]",
        },
        {
            title: "Approved Donations",
            value: approvedDonations.length.toLocaleString("en-NP"),
            description: "Successfully verified contributions",
            icon: CheckCircle2,
            iconStyle: "bg-[#E5F2E1] text-[#166534]",
        },
    ];

    const attentionItems = pendingDonations.map((donation) => ({
        id: donation.id,
        title: shortReference(donation.reference),
        description:
            donation.type === "FUND"
                ? `NPR ${donation.amount?.toLocaleString("en-NP")} donation awaiting verification`
                : `${donation.quantity} ${donation.unit} of ${donation.itemName} awaiting verification`,
        date: donation.donatedAt,
    }));

    const approvedPercentage =
        demoDonations.length > 0
            ? Math.round(
                (approvedDonations.length / demoDonations.length) * 100
            )
            : 0;

    return (
        <main className="min-h-screen w-full bg-[#FFFCF6] px-1.5 py-3 sm:px-2.5 sm:py-4 lg:px-3 xl:px-4 2xl:px-5">
            <div className="mx-auto w-full max-w-[1600px] space-y-7">
                <header className="flex flex-col justify-between gap-5 rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-7 lg:p-8">
                    <div className="min-w-0">
                        <p className="mb-2 text-sm font-semibold text-[#27824B]">
                            Welcome back, Donor
                        </p>

                        <h1 className="break-words text-3xl font-bold tracking-tight text-[#183B2A] sm:text-4xl">
                            Donor Overview
                        </h1>

                        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#647568] sm:text-base">
                            Track your contributions, follow donation
                            verification progress, and discover campaigns
                            where your support can make a difference.
                        </p>
                    </div>

                    <div className="flex w-full flex-col gap-3 sm:w-auto sm:items-end">
                        <div className="flex items-center gap-3 rounded-xl border border-[#D8E8D4] bg-[#F5F9F2] px-5 py-3.5 text-sm text-[#183B2A]">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E5F2E1] text-[#166534]">
                                <CalendarDays size={19} />
                            </div>

                            <div>
                                <p className="text-sm font-semibold leading-6">
                                    {currentDate}
                                </p>

                                <p className="mt-0.5 text-xs text-[#647568]">
                                    Today
                                </p>
                            </div>
                        </div>

                        <Link
                            href="/dashboard/donor/campaigns"
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#166534] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#14532D]"
                        >
                            <Heart size={17} />
                            Explore Campaigns
                            <ArrowRight size={16} />
                        </Link>
                    </div>
                </header>

                <section
                    aria-label="Donor statistics"
                    className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4"
                >
                    {stats.map((stat) => {
                        const Icon = stat.icon;

                        return (
                            <div
                                key={stat.title}
                                className="rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm sm:p-6"
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-medium text-[#647568]">
                                            {stat.title}
                                        </p>

                                        <p className="mt-3 break-words text-2xl font-bold tracking-tight text-[#183B2A] sm:text-3xl">
                                            {stat.value}
                                        </p>
                                    </div>

                                    <div
                                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${stat.iconStyle}`}
                                    >
                                        <Icon size={22} strokeWidth={1.8} />
                                    </div>
                                </div>

                                <p className="mt-4 text-xs leading-5 text-[#647568]">
                                    {stat.description}
                                </p>
                            </div>
                        );
                    })}
                </section>

                <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                    <div className="rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm sm:p-6 xl:col-span-2">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <SectionHeading
                                title="Donation Overview"
                                description="A summary of your contribution verification progress"
                            />

                            <div className="rounded-xl border border-[#D8E8D4] bg-[#F5F9F2] px-4 py-3">
                                <p className="text-xs font-medium text-[#166534]">
                                    Approval progress
                                </p>

                                <p className="mt-1 text-xl font-bold tracking-tight text-[#14532D]">
                                    {approvedPercentage}%
                                </p>
                            </div>
                        </div>

                        <div className="mt-8">
                            <div className="mb-3 flex items-center justify-between gap-3 text-sm">
                                <span className="font-medium text-[#536458]">
                                    Approved contributions
                                </span>

                                <span className="font-semibold text-[#166534]">
                                    {approvedDonations.length} of{" "}
                                    {demoDonations.length}
                                </span>
                            </div>

                            <div className="h-3 overflow-hidden rounded-full bg-[#EDF2E9]">
                                <div
                                    className="h-full rounded-full bg-[#27824B] transition-all duration-300"
                                    style={{
                                        width: `${approvedPercentage}%`,
                                    }}
                                />
                            </div>
                        </div>

                        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="rounded-xl border border-[#E5EDE3] bg-[#FCFDFB] p-4">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4EBD8] text-[#8A6425]">
                                        <Clock3 size={20} />
                                    </div>

                                    <div>
                                        <p className="text-xs text-[#647568]">
                                            Awaiting verification
                                        </p>

                                        <p className="mt-1 text-xl font-bold text-[#183B2A]">
                                            {pendingDonations.length}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-xl border border-[#E5EDE3] bg-[#FCFDFB] p-4">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E5F2E1] text-[#166534]">
                                        <CheckCircle2 size={20} />
                                    </div>

                                    <div>
                                        <p className="text-xs text-[#647568]">
                                            Successfully approved
                                        </p>

                                        <p className="mt-1 text-xl font-bold text-[#183B2A]">
                                            {approvedDonations.length}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 flex items-center gap-2 border-t border-[#EDF2E9] pt-4 text-xs text-[#647568]">
                            <span className="h-2.5 w-2.5 rounded-sm bg-[#27824B]" />
                            Donation verification status

                            <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-[#E5F2E1] px-2.5 py-1 font-semibold text-[#166534]">
                                <TrendingUp size={14} />
                                Demo overview
                            </span>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm sm:p-6">
                        <SectionHeading
                            title="Needs Attention"
                            description="Donations awaiting verification"
                            href="/dashboard/donor/donations"
                            linkLabel="My donations"
                        />

                        <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-[#E9DCC0] bg-[#FBF6EA] p-4">
                            <div className="flex min-w-0 items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#8A6425]">
                                    <Clock3 size={21} />
                                </div>

                                <div className="min-w-0">
                                    <p className="text-sm font-semibold text-[#6F501D]">
                                        Pending donations
                                    </p>

                                    <p className="mt-1 text-xs leading-5 text-[#8A6425]">
                                        Contributions awaiting review
                                    </p>
                                </div>
                            </div>

                            <span className="text-2xl font-bold tabular-nums text-[#6F501D]">
                                {attentionItems.length}
                            </span>
                        </div>

                        <div className="mt-4 space-y-1">
                            {attentionItems.slice(0, 5).map((item) => (
                                <div
                                    key={item.id}
                                    className="flex items-center gap-3 rounded-xl border border-transparent p-3"
                                >
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4EBD8] text-[#8A6425]">
                                        <Gift size={19} />
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-semibold text-[#183B2A]">
                                            {item.title}
                                        </p>

                                        <p className="mt-1 text-xs leading-5 text-[#647568]">
                                            {item.description}
                                        </p>

                                        <p className="mt-1 text-[11px] text-[#829184]">
                                            {formatDate(item.date)}
                                        </p>
                                    </div>
                                </div>
                            ))}

                            {attentionItems.length === 0 && (
                                <p className="py-8 text-center text-sm text-[#647568]">
                                    No pending donations right now.
                                </p>
                            )}
                        </div>
                    </div>
                </section>

                <section className="overflow-hidden rounded-2xl border border-[#E5EDE3] bg-white shadow-sm">
                    <div className="border-b border-[#E5EDE3] px-5 py-5 sm:px-6">
                        <SectionHeading
                            title="Recent Donations"
                            description="A quick look at your latest contributions"
                            href="/dashboard/donor/donations"
                        />
                    </div>

                    <div className="divide-y divide-[#EDF2E9]">
                        {demoDonations.map((donation) => {
                            const isApproved =
                                donation.status === "APPROVED";

                            const isReceived =
                                donation.status === "RECEIVED";

                            const statusStyle = isApproved
                                ? "bg-[#E5F2E1] text-[#166534]"
                                : isReceived
                                    ? "bg-[#E6F2F6] text-[#28657A]"
                                    : "bg-[#F4EBD8] text-[#8A6425]";

                            return (
                                <div
                                    key={donation.id}
                                    className="flex flex-col gap-4 p-5 transition-colors hover:bg-[#FCFDFB] sm:flex-row sm:items-center sm:justify-between sm:px-6"
                                >
                                    <div className="flex min-w-0 items-start gap-3">
                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E5F2E1] text-[#166534]">
                                            {donation.type === "FUND" ? (
                                                <Wallet size={21} />
                                            ) : (
                                                <Package size={21} />
                                            )}
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h4 className="text-sm font-semibold text-[#183B2A]">
                                                    {donation.campaign}
                                                </h4>

                                                <span
                                                    className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusStyle}`}
                                                >
                                                    {statusLabel(
                                                        donation.status
                                                    )}
                                                </span>
                                            </div>

                                            <p className="mt-1 text-xs leading-5 text-[#647568]">
                                                {donation.ngo}
                                            </p>

                                            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#647568]">
                                                {donation.type === "FUND" ? (
                                                    <span className="inline-flex items-center gap-1.5">
                                                        <Wallet size={14} />
                                                        {donation.currency}{" "}
                                                        {donation.amount?.toLocaleString(
                                                            "en-NP"
                                                        )}
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5">
                                                        <Package size={14} />
                                                        {donation.itemName} ·{" "}
                                                        {donation.quantity}{" "}
                                                        {donation.unit}
                                                    </span>
                                                )}

                                                <span className="inline-flex items-center gap-1.5">
                                                    <CalendarDays size={14} />
                                                    {formatDate(
                                                        donation.donatedAt
                                                    )}
                                                </span>
                                            </div>

                                            <p className="mt-2 text-xs text-[#829184]">
                                                {shortReference(
                                                    donation.reference
                                                )}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex shrink-0 items-center gap-2 self-start sm:self-center">
                                        {isApproved ? (
                                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#E5F2E1] px-3 py-2 text-xs font-semibold text-[#166534]">
                                                <CheckCircle2 size={15} />
                                                Approved
                                            </span>
                                        ) : isReceived ? (
                                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#E6F2F6] px-3 py-2 text-xs font-semibold text-[#28657A]">
                                                <Package size={15} />
                                                Received
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E9DCC0] bg-[#FBF6EA] px-3 py-2 text-xs font-semibold text-[#8A6425]">
                                                <Clock3 size={15} />
                                                Submitted
                                            </span>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="border-t border-[#E5EDE3] bg-[#FCFDFB] px-5 py-4 sm:px-6">
                        <p className="text-xs leading-5 text-[#647568]">
                            Demonstration donation records are displayed
                            here. Your actual donation history will be
                            connected to the backend later.
                        </p>
                    </div>
                </section>

                <section className="grid grid-cols-1 gap-6 2xl:grid-cols-3">
                    <div className="rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm sm:p-6 2xl:col-span-2">
                        <SectionHeading
                            title="Recent Activity"
                            description="A summary of your latest donation updates"
                        />

                        <div className="mt-5 space-y-1">
                            {demoActivities.map((activity) => {
                                const isApproved =
                                    activity.type === "APPROVED";

                                const isReceived =
                                    activity.type === "RECEIVED";

                                return (
                                    <div
                                        key={activity.id}
                                        className="flex items-start gap-3 rounded-xl p-3 transition hover:bg-[#F5F9F2]"
                                    >
                                        <div
                                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${isApproved
                                                ? "bg-[#E5F2E1] text-[#166534]"
                                                : isReceived
                                                    ? "bg-[#E6F2F6] text-[#28657A]"
                                                    : "bg-[#F4EBD8] text-[#8A6425]"
                                                }`}
                                        >
                                            {isApproved ? (
                                                <CheckCircle2 size={19} />
                                            ) : isReceived ? (
                                                <Package size={19} />
                                            ) : (
                                                <HandHeart size={19} />
                                            )}
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm font-semibold text-[#183B2A]">
                                                {activity.title}
                                            </p>

                                            <p className="mt-1 text-xs leading-5 text-[#647568]">
                                                {activity.description}
                                            </p>

                                            <p className="mt-1 text-[11px] text-[#829184]">
                                                {formatDateTime(activity.date)}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm sm:p-6">
                        <SectionHeading
                            title="Donor Guidelines"
                            description="Make your contributions count"
                        />

                        <div className="mt-5 space-y-3">
                            {[
                                {
                                    title: "Explore campaigns",
                                    description:
                                        "Find campaigns that match the causes you want to support.",
                                    icon: Heart,
                                },
                                {
                                    title: "Make contributions",
                                    description:
                                        "Support approved campaigns through fund or item donations.",
                                    icon: Gift,
                                },
                                {
                                    title: "Track your donations",
                                    description:
                                        "Follow your contribution status and verification history.",
                                    icon: History,
                                },
                            ].map((item, index) => {
                                const Icon = item.icon;

                                return (
                                    <div
                                        key={item.title}
                                        className="flex items-start gap-3 rounded-xl border border-[#EDF2E9] bg-[#FCFDFB] p-3"
                                    >
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E5F2E1] text-[#166534]">
                                            <Icon size={19} />
                                        </div>

                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold text-[#183B2A]">
                                                {index + 1}. {item.title}
                                            </p>

                                            <p className="mt-1 text-xs leading-5 text-[#647568]">
                                                {item.description}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="mt-5 rounded-xl border border-[#D8E8D4] bg-[#F5F9F2] p-4">
                            <div className="flex items-start gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E5F2E1] text-[#166534]">
                                    <ShieldCheck size={21} />
                                </div>

                                <div className="min-w-0">
                                    <p className="text-sm font-semibold text-[#14532D]">
                                        Transparent contributions
                                    </p>

                                    <p className="mt-1 text-xs leading-5 text-[#31523C]">
                                        Track your donation records and
                                        verification status through
                                        ShareHope.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm sm:p-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E5F2E1] text-[#166534]">
                                <Users size={22} />
                            </div>

                            <div>
                                <h3 className="text-sm font-bold text-[#183B2A]">
                                    Together, we can make a difference
                                </h3>

                                <p className="mt-1 text-sm leading-5 text-[#647568]">
                                    Every contribution brings us one step
                                    closer to helping those in need.
                                </p>
                            </div>
                        </div>

                        <Link
                            href="/dashboard/donor/campaigns"
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#166534] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#14532D]"
                        >
                            <Heart size={16} />
                            Support a Campaign
                            <ArrowRight size={16} />
                        </Link>
                    </div>
                </section>

                <p className="pb-2 text-center text-xs leading-5 text-[#829184]">
                    ShareHope Donor Workspace · Demonstration data only
                </p>
            </div>
        </main>
    );
}
