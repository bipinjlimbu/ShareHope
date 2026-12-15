"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import OverviewSkeleton from "@/components/skeleton/ngo-staff/OverviewSkeleton";

import {
    Activity,
    ArrowRight,
    ArrowUpRight,
    CalendarDays,
    CheckCircle2,
    Clock3,
    ClipboardList,
    HandHeart,
    Package,
    ShieldCheck,
    TrendingUp,
    UserRound,
    Users,
} from "lucide-react";

const demoAssignments = [
    {
        id: 1,
        reference: "a12f9c21-7b34-4d20-9f18-000000001052",
        campaign: "Community Food Support",
        donor: "Sita Karki",
        itemName: "Rice",
        quantity: 25,
        unit: "kg",
        condition: "NEW",
        status: "ASSIGNED",
        assignedAt: "2026-12-14T09:30:00Z",
    },
    {
        id: 2,
        reference: "a12f9c21-7b34-4d20-9f18-000000001051",
        campaign: "Winter Relief Program",
        donor: "Aarav Sharma",
        itemName: "Blankets",
        quantity: 15,
        unit: "pieces",
        condition: "NEW",
        status: "RECEIVED",
        assignedAt: "2026-12-13T08:15:00Z",
    },
    {
        id: 3,
        reference: "a12f9c21-7b34-4d20-9f18-000000001050",
        campaign: "Education for Every Child",
        donor: "Anonymous Donor",
        itemName: "School Bags",
        quantity: 10,
        unit: "pieces",
        condition: "NEW",
        status: "ASSIGNED",
        assignedAt: "2026-12-12T11:00:00Z",
    },
    {
        id: 4,
        reference: "a12f9c21-7b34-4d20-9f18-000000001049",
        campaign: "Community Food Support",
        donor: "Rohan Thapa",
        itemName: "Cooking Oil",
        quantity: 12,
        unit: "litres",
        condition: "NEW",
        status: "RECEIVED",
        assignedAt: "2026-12-11T10:00:00Z",
    },
];

const demoActivities = [
    {
        id: 1,
        title: "New donation assigned",
        description: "25 kg Rice assigned for Community Food Support.",
        date: "2026-12-14T09:30:00Z",
        type: "ASSIGNED",
    },
    {
        id: 2,
        title: "Donation marked as received",
        description: "15 Blankets successfully marked as received.",
        date: "2026-12-13T10:45:00Z",
        type: "RECEIVED",
    },
    {
        id: 3,
        title: "New donation assigned",
        description: "10 School Bags assigned for Education for Every Child.",
        date: "2026-12-12T11:00:00Z",
        type: "ASSIGNED",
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

export default function NGOStaffDashboardPage() {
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
        return <OverviewSkeleton />;
    }

    const assignedDonations = demoAssignments.filter(
        (assignment) => assignment.status === "ASSIGNED"
    );

    const receivedDonations = demoAssignments.filter(
        (assignment) => assignment.status === "RECEIVED"
    );

    const totalItems = demoAssignments.reduce(
        (total, assignment) => total + assignment.quantity,
        0
    );

    const stats = [
        {
            title: "Total Assignments",
            value: demoAssignments.length.toLocaleString("en-NP"),
            description: "All donations assigned to you",
            icon: ClipboardList,
            iconStyle: "bg-[#E5F2E1] text-[#166534]",
        },
        {
            title: "Pending Collections",
            value: assignedDonations.length.toLocaleString("en-NP"),
            description: "Items waiting to be collected",
            icon: Clock3,
            iconStyle: "bg-[#F4EBD8] text-[#8A6425]",
        },
        {
            title: "Items Received",
            value: receivedDonations.length.toLocaleString("en-NP"),
            description: "Collections marked as received",
            icon: Package,
            iconStyle: "bg-[#E6F2E6] text-[#27824B]",
        },
        {
            title: "Total Item Quantity",
            value: totalItems.toLocaleString("en-NP"),
            description: "Items included in your assignments",
            icon: HandHeart,
            iconStyle: "bg-[#F1EAF8] text-[#76539A]",
        },
    ];

    const attentionItems = assignedDonations.map((assignment) => ({
        id: assignment.id,
        title: shortReference(assignment.reference),
        description: `${assignment.quantity} ${assignment.unit} of ${assignment.itemName} awaiting collection`,
        date: assignment.assignedAt,
    }));

    const firstName = "Staff Member";

    return (
        <main className="min-h-screen w-full bg-[#FFFCF6] px-1.5 py-3 sm:px-2.5 sm:py-4 lg:px-3 xl:px-4 2xl:px-5">
            <div className="mx-auto w-full max-w-[1600px] space-y-7">
                <header className="flex flex-col justify-between gap-5 rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-7 lg:p-8">
                    <div className="min-w-0">
                        <p className="mb-2 text-sm font-semibold text-[#27824B]">
                            Welcome back, {firstName}
                        </p>

                        <h1 className="break-words text-3xl font-bold tracking-tight text-[#183B2A] sm:text-4xl">
                            Staff Overview
                        </h1>

                        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#647568] sm:text-base">
                            Manage your assigned donations, keep track of item
                            collections, and update the receiving status of
                            contributions.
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
                    </div>
                </header>

                <section
                    aria-label="Staff statistics"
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
                                title="Assignment Overview"
                                description="Your current donation collection progress"
                            />

                            <div className="rounded-xl border border-[#D8E8D4] bg-[#F5F9F2] px-4 py-3">
                                <p className="text-xs font-medium text-[#166534]">
                                    Collection progress
                                </p>
                                <p className="mt-1 text-xl font-bold tracking-tight text-[#14532D]">
                                    {demoAssignments.length > 0
                                        ? Math.round(
                                            (receivedDonations.length /
                                                demoAssignments.length) *
                                            100
                                        )
                                        : 0}
                                    %
                                </p>
                            </div>
                        </div>

                        <div className="mt-8">
                            <div className="mb-3 flex items-center justify-between gap-3 text-sm">
                                <span className="font-medium text-[#536458]">
                                    Received assignments
                                </span>
                                <span className="font-semibold text-[#166534]">
                                    {receivedDonations.length} of{" "}
                                    {demoAssignments.length}
                                </span>
                            </div>

                            <div className="h-3 overflow-hidden rounded-full bg-[#EDF2E9]">
                                <div
                                    className="h-full rounded-full bg-[#27824B] transition-all duration-300"
                                    style={{
                                        width: `${demoAssignments.length > 0
                                            ? (receivedDonations.length /
                                                demoAssignments.length) *
                                            100
                                            : 0
                                            }%`,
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
                                            Awaiting collection
                                        </p>
                                        <p className="mt-1 text-xl font-bold text-[#183B2A]">
                                            {assignedDonations.length}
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
                                            Successfully received
                                        </p>
                                        <p className="mt-1 text-xl font-bold text-[#183B2A]">
                                            {receivedDonations.length}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 flex items-center gap-2 border-t border-[#EDF2E9] pt-4 text-xs text-[#647568]">
                            <span className="h-2.5 w-2.5 rounded-sm bg-[#27824B]" />
                            Donation collection status

                            <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-[#E5F2E1] px-2.5 py-1 font-semibold text-[#166534]">
                                <TrendingUp size={14} />
                                Demo overview
                            </span>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm sm:p-6">
                        <SectionHeading
                            title="Needs Attention"
                            description="Assignments waiting for collection"
                        />

                        <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-[#E9DCC0] bg-[#FBF6EA] p-4">
                            <div className="flex min-w-0 items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#8A6425]">
                                    <Clock3 size={21} />
                                </div>

                                <div className="min-w-0">
                                    <p className="text-sm font-semibold text-[#6F501D]">
                                        Pending collections
                                    </p>
                                    <p className="mt-1 text-xs leading-5 text-[#8A6425]">
                                        Assigned items to collect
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
                                        <Package size={19} />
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
                                    No pending collections right now.
                                </p>
                            )}
                        </div>
                    </div>
                </section>

                <section className="overflow-hidden rounded-2xl border border-[#E5EDE3] bg-white shadow-sm">
                    <div className="border-b border-[#E5EDE3] px-5 py-5 sm:px-6">
                        <SectionHeading
                            title="My Assigned Donations"
                            description="Donations assigned to you by your NGO administrator"
                        />
                    </div>

                    <div className="divide-y divide-[#EDF2E9]">
                        {demoAssignments.map((assignment) => {
                            const isReceived =
                                assignment.status === "RECEIVED";

                            const statusStyle = isReceived
                                ? "bg-[#E5F2E1] text-[#166534]"
                                : "bg-[#F4EBD8] text-[#8A6425]";

                            return (
                                <div
                                    key={assignment.id}
                                    className="flex flex-col gap-4 p-5 transition-colors hover:bg-[#FCFDFB] sm:flex-row sm:items-center sm:justify-between sm:px-6"
                                >
                                    <div className="flex min-w-0 items-start gap-3">
                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E5F2E1] text-[#166534]">
                                            <Package size={21} />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h4 className="text-sm font-semibold text-[#183B2A]">
                                                    {assignment.itemName}
                                                </h4>

                                                <span
                                                    className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusStyle}`}
                                                >
                                                    {statusLabel(
                                                        assignment.status
                                                    )}
                                                </span>
                                            </div>

                                            <p className="mt-1 text-xs leading-5 text-[#647568]">
                                                {assignment.campaign}
                                            </p>

                                            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#647568]">
                                                <span className="inline-flex items-center gap-1.5">
                                                    <Package size={14} />
                                                    {assignment.quantity}{" "}
                                                    {assignment.unit}
                                                </span>

                                                <span className="inline-flex items-center gap-1.5">
                                                    <UserRound size={14} />
                                                    {assignment.donor}
                                                </span>
                                            </div>

                                            <p className="mt-2 text-xs text-[#829184]">
                                                {shortReference(
                                                    assignment.reference
                                                )}
                                                {" · "}
                                                Assigned{" "}
                                                {formatDate(
                                                    assignment.assignedAt
                                                )}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex shrink-0 items-center gap-2 self-start sm:self-center">
                                        {isReceived ? (
                                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#E5F2E1] px-3 py-2 text-xs font-semibold text-[#166534]">
                                                <CheckCircle2 size={15} />
                                                Received
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E9DCC0] bg-[#FBF6EA] px-3 py-2 text-xs font-semibold text-[#8A6425]">
                                                <Clock3 size={15} />
                                                Awaiting collection
                                            </span>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="border-t border-[#E5EDE3] bg-[#FCFDFB] px-5 py-4 sm:px-6">
                        <p className="text-xs leading-5 text-[#647568]">
                            Demonstration assignments are displayed here.
                            Your assigned donation records will be connected
                            to the backend later.
                        </p>
                    </div>
                </section>

                <section className="grid grid-cols-1 gap-6 2xl:grid-cols-3">
                    <div className="rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm sm:p-6 2xl:col-span-2">
                        <SectionHeading
                            title="Recent Activity"
                            description="A summary of your latest assignment updates"
                        />

                        <div className="mt-5 space-y-1">
                            {demoActivities.map((activity) => {
                                const isReceived =
                                    activity.type === "RECEIVED";

                                return (
                                    <div
                                        key={activity.id}
                                        className="flex items-start gap-3 rounded-xl p-3 transition hover:bg-[#F5F9F2]"
                                    >
                                        <div
                                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${isReceived
                                                ? "bg-[#E5F2E1] text-[#166534]"
                                                : "bg-[#F4EBD8] text-[#8A6425]"
                                                }`}
                                        >
                                            {isReceived ? (
                                                <CheckCircle2 size={19} />
                                            ) : (
                                                <ClipboardList size={19} />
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
                            title="Staff Guidelines"
                            description="Your responsibilities"
                        />

                        <div className="mt-5 space-y-3">
                            {[
                                {
                                    title: "Check assignments",
                                    description:
                                        "Review the donation items assigned to you.",
                                    icon: ClipboardList,
                                },
                                {
                                    title: "Collect donations",
                                    description:
                                        "Coordinate and collect the assigned items.",
                                    icon: Package,
                                },
                                {
                                    title: "Update receiving status",
                                    description:
                                        "Mark an assignment as received after collection.",
                                    icon: CheckCircle2,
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
                                        Responsible collection
                                    </p>
                                    <p className="mt-1 text-xs leading-5 text-[#31523C]">
                                        Always update the receiving status
                                        accurately. Final donation verification
                                        is handled by your NGO administrator.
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
                                    Every collection makes a difference
                                </h3>
                                <p className="mt-1 text-sm leading-5 text-[#647568]">
                                    Help your organization maintain accurate
                                    donation collection records.
                                </p>
                            </div>
                        </div>

                        <div className="inline-flex items-center gap-2 rounded-xl bg-[#166534] px-5 py-3 text-sm font-semibold text-white shadow-sm">
                            <CheckCircle2 size={16} />
                            Staff Workspace
                        </div>
                    </div>
                </section>

                <p className="pb-2 text-center text-xs leading-5 text-[#829184]">
                    ShareHope NGO Staff Workspace · Demonstration data only
                </p>
            </div>
        </main>
    );
}