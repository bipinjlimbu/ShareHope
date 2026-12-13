"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
    CalendarDays,
    CheckCircle2,
    Clock3,
    CreditCard,
    FileText,
    Globe,
    Hash,
    ImageIcon,
    Mail,
    MapPin,
    Package,
    Phone,
    ShieldCheck,
    User,
    Wallet,
    X,
    XCircle,
} from "lucide-react";
import type {
    Donation,
    DonationItemList,
    DonationPaymentRecordList,
} from "@/types/donation";
import DonationDetailsModalSkeleton from "@/components/skeleton/dashboard/DonationDetailsModalSkeleton";

interface DonationDetailsModalProps {
    donation: Donation;
    payments: DonationPaymentRecordList;
    items: DonationItemList;
    onClose: () => void;
    loading?: boolean;
}

const statusStyles: Record<string, string> = {
    SUBMITTED: "border-amber-200 bg-amber-50 text-amber-800",
    RECEIVED: "border-blue-200 bg-blue-50 text-blue-800",
    APPROVED: "border-green-200 bg-green-50 text-green-800",
    VERIFIED: "border-green-200 bg-green-50 text-green-800",
    REJECTED: "border-red-200 bg-red-50 text-red-800",
    CANCELLED: "border-slate-200 bg-slate-50 text-slate-600",
    SUCCESS: "border-green-200 bg-green-50 text-green-800",
    PENDING: "border-amber-200 bg-amber-50 text-amber-800",
    FAILED: "border-red-200 bg-red-50 text-red-800",
    ACCEPTED: "border-green-200 bg-green-50 text-green-800",
    REFUNDED: "border-purple-200 bg-purple-50 text-purple-800",
    ACTIVE: "border-green-200 bg-green-50 text-green-800",
    INACTIVE: "border-slate-200 bg-slate-50 text-slate-600",
    COMPLETED: "border-blue-200 bg-blue-50 text-blue-800",
};

function formatDate(value?: string | null): string {
    if (!value) return "Not available";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Not available";

    return new Intl.DateTimeFormat("en-NP", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Asia/Kathmandu",
    }).format(date);
}

function formatAmount(value: string | number | null | undefined): string {
    const amount = Number(value ?? 0);

    if (!Number.isFinite(amount)) return "0";

    return new Intl.NumberFormat("en-NP", {
        maximumFractionDigits: 2,
    }).format(amount);
}

function formatStatus(status?: string | null): string {
    if (!status) return "Not available";

    return status
        .replaceAll("_", " ")
        .toLowerCase()
        .replace(/\b\w/g, (character) => character.toUpperCase());
}

function getMediaUrl(path: string | null | undefined): string {
    if (!path) return "";

    if (/^https?:\/\//i.test(path)) return path;

    const apiUrl = process.env.NEXT_PUBLIC_API_URL;

    if (!apiUrl) return path;

    try {
        const apiOrigin = new URL(apiUrl).origin;
        return new URL(path, apiOrigin).toString();
    } catch {
        return path;
    }
}

function getPersonName(
    person: Donation["donor"] | Donation["campaign"]["created_by"]
): string {
    if (!person) return "Not available";

    const fullName = `${person.first_name ?? ""} ${person.last_name ?? ""}`.trim();

    return fullName || person.username || "Unknown user";
}

function StatusBadge({ status }: { status: string }) {
    const normalized = (status || "UNKNOWN").toUpperCase();

    const className =
        statusStyles[normalized] ??
        "border-[#E1E9DC] bg-[#F4F7F0] text-[#536653]";

    const Icon =
        normalized === "ACTIVE" ||
            normalized === "APPROVED" ||
            normalized === "SUCCESS" ||
            normalized === "ACCEPTED" ||
            normalized === "COMPLETED"
            ? CheckCircle2
            : normalized === "REJECTED" ||
                normalized === "CANCELLED" ||
                normalized === "FAILED"
                ? XCircle
                : Clock3;

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${className}`}
        >
            <Icon size={13} />
            {formatStatus(normalized)}
        </span>
    );
}

function DetailField({
    label,
    value,
    icon: Icon,
}: {
    label: string;
    value: string | number | null | undefined;
    icon?: typeof Globe;
}) {
    return (
        <div className="min-w-0 rounded-xl border border-[#E8EDE4] bg-white/70 p-4">
            <p className="flex items-center gap-2 text-xs font-medium text-[#718071]">
                {Icon && (
                    <Icon size={14} className="shrink-0 text-[#4C8154]" />
                )}
                {label}
            </p>

            <p className="mt-2 break-words text-sm font-semibold leading-6 text-[#183B2A]">
                {value === null ||
                    value === undefined ||
                    String(value).trim() === ""
                    ? "Not provided"
                    : value}
            </p>
        </div>
    );
}

function SectionHeading({
    title,
    description,
    icon: Icon,
}: {
    title: string;
    description?: string;
    icon: typeof Globe;
}) {
    return (
        <div className="mb-4 flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E5F2E1] text-[#166534]">
                <Icon size={19} />
            </div>

            <div>
                <h3 className="font-bold text-[#183B2A]">{title}</h3>

                {description && (
                    <p className="mt-1 text-sm leading-5 text-[#718071]">
                        {description}
                    </p>
                )}
            </div>
        </div>
    );
}

function MediaImage({
    src,
    alt,
    fallback,
    className,
}: {
    src: string | null | undefined;
    alt: string;
    fallback: ReactNode;
    className: string;
}) {
    const [imageFailed, setImageFailed] = useState(false);
    const imageUrl = getMediaUrl(src);

    useEffect(() => {
        setImageFailed(false);
    }, [src]);

    return imageUrl && !imageFailed ? (
        <img
            src={imageUrl}
            alt={alt}
            className={className}
            onError={() => setImageFailed(true)}
        />
    ) : (
        <div
            className={`${className} flex items-center justify-center bg-[#E5F2E1] text-[#4C8154]`}
        >
            {fallback}
        </div>
    );
}

function CampaignHeroImage({ donation }: { donation: Donation }) {
    return (
        <div className="aspect-video w-full overflow-hidden rounded-2xl border border-[#DDE8D7] bg-[#E5F2E1] text-[#166534]">
            <MediaImage
                src={donation.campaign?.campaign_image}
                alt={donation.campaign?.title || "Campaign"}
                fallback={
                    <div className="flex flex-col items-center justify-center gap-2">
                        <ImageIcon size={34} />
                        <span className="text-sm font-medium">
                            No campaign image
                        </span>
                    </div>
                }
                className="h-full w-full object-cover"
            />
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
    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                onClose();
            }
        }

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [onClose]);

    if (loading) {
        return <DonationDetailsModalSkeleton />;
    }

    const campaign = donation.campaign;
    const ngo = campaign?.ngo;
    const donor = donation.donor;

    const donorName = getPersonName(donor) !== "Not available"
        ? getPersonName(donor)
        : donation.donor_name || "Unknown Donor";

    const donorEmail = donor?.email || donation.donor_email;
    const donorPhone = donor?.phone || donation.donor_phone;

    const totalPaid = payments
        .filter(
            (payment) =>
                payment.status === "SUCCESS" ||
                payment.status === "ACCEPTED"
        )
        .reduce(
            (total, payment) => total + Number(payment.amount || 0),
            0
        );

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#102719]/55 p-3 backdrop-blur-sm sm:p-6"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="donation-details-title"
                className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#E1E9DC] bg-[#FFFCF6] shadow-2xl sm:rounded-3xl"
            >
                <header className="flex items-start justify-between gap-4 border-b border-[#E1E9DC] px-5 py-5 sm:px-7">
                    <div className="flex min-w-0 items-start gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E5F2E1] text-[#166534]">
                            <Wallet size={24} />
                        </div>

                        <div className="min-w-0">
                            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#27824B]">
                                Donation record
                            </p>

                            <h2
                                id="donation-details-title"
                                className="mt-1 break-words text-xl font-bold text-[#183B2A] sm:text-2xl"
                            >
                                Donation Details
                            </h2>

                            <p className="mt-1 break-all text-sm text-[#718071]">
                                Reference: {donation.reference_number}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close donation details"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#617263] transition hover:bg-[#EAF2E5] hover:text-[#183B2A]"
                    >
                        <X size={21} />
                    </button>
                </header>

                <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-7">
                    <div className="space-y-7">
                        <section className="rounded-2xl border border-[#DDE8D7] bg-[#F4F8F0] p-4 sm:p-5">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wider text-[#718071]">
                                        Donation status
                                    </p>

                                    <div className="mt-2 flex flex-wrap items-center gap-2">
                                        <StatusBadge status={donation.status} />

                                        <span className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#166534]">
                                            {donation.donation_type}
                                        </span>
                                    </div>
                                </div>

                                <div className="text-sm text-[#617263]">
                                    <span className="font-medium">
                                        Submitted:
                                    </span>{" "}
                                    {formatDate(donation.created_at)}
                                </div>
                            </div>
                        </section>

                        <section>
                            <SectionHeading
                                title="Donation information"
                                description="The main details and identification of this donation."
                                icon={Wallet}
                            />

                            <div className="grid gap-3 sm:grid-cols-2">
                                <DetailField
                                    label="Donation ID"
                                    value={`#${donation.id}`}
                                    icon={Hash}
                                />

                                <DetailField
                                    label="Reference number"
                                    value={donation.reference_number}
                                    icon={Hash}
                                />

                                <DetailField
                                    label="Donation type"
                                    value={donation.donation_type}
                                    icon={Package}
                                />

                                <DetailField
                                    label="Donation status"
                                    value={formatStatus(donation.status)}
                                    icon={CheckCircle2}
                                />

                                <DetailField
                                    label="Anonymous donation"
                                    value={donation.is_anonymous ? "Yes" : "No"}
                                    icon={User}
                                />

                                <DetailField
                                    label="Submitted at"
                                    value={formatDate(donation.created_at)}
                                    icon={CalendarDays}
                                />
                            </div>
                        </section>

                        <section>
                            <SectionHeading
                                title="Donor information"
                                description="Information about the person who submitted this donation."
                                icon={User}
                            />

                            {donation.is_anonymous ? (
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <DetailField
                                        label="Donor name"
                                        value="Anonymous Donor"
                                    />
                                    <DetailField
                                        label="Donor email"
                                        value="Hidden"
                                    />
                                    <DetailField
                                        label="Donor phone"
                                        value="Hidden"
                                    />
                                    <DetailField
                                        label="Account information"
                                        value="Anonymous donation"
                                    />
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    <div className="flex items-center gap-4 rounded-xl border border-[#E8EDE4] bg-white/70 p-4">
                                        <MediaImage
                                            src={donor?.profile_picture}
                                            alt={donorName}
                                            fallback={<User size={25} />}
                                            className="h-16 w-16 shrink-0 rounded-full border border-[#E1E9DC] object-cover"
                                        />

                                        <div className="min-w-0">
                                            <p className="break-words text-base font-bold text-[#183B2A]">
                                                {donorName}
                                            </p>
                                            <p className="mt-1 break-words text-sm text-[#718071]">
                                                {donor?.username || "Donor"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid gap-3 sm:grid-cols-2">
                                        <DetailField
                                            label="Email"
                                            value={donorEmail}
                                            icon={Mail}
                                        />
                                        <DetailField
                                            label="Phone"
                                            value={donorPhone}
                                            icon={Phone}
                                        />
                                        <DetailField
                                            label="User ID"
                                            value={donor?.id}
                                            icon={Hash}
                                        />
                                        <DetailField
                                            label="Account role"
                                            value={donor?.role}
                                        />
                                        <DetailField
                                            label="Email verified"
                                            value={
                                                donor
                                                    ? donor.is_verified
                                                        ? "Verified"
                                                        : "Not verified"
                                                    : null
                                            }
                                            icon={ShieldCheck}
                                        />
                                        <DetailField
                                            label="Account created"
                                            value={
                                                donor?.date_joined
                                                    ? formatDate(donor.date_joined)
                                                    : null
                                            }
                                            icon={CalendarDays}
                                        />
                                    </div>
                                </div>
                            )}
                        </section>

                        <section>
                            <SectionHeading
                                title="Campaign information"
                                description="Details of the campaign receiving this donation."
                                icon={Globe}
                            />

                            <div className="space-y-4">
                                <CampaignHeroImage donation={donation} />

                                <div className="grid gap-3 sm:grid-cols-2">
                                    <DetailField
                                        label="Campaign ID"
                                        value={campaign?.id}
                                        icon={Hash}
                                    />
                                    <DetailField
                                        label="Campaign title"
                                        value={campaign?.title}
                                        icon={Globe}
                                    />
                                    <DetailField
                                        label="Category"
                                        value={campaign?.category}
                                    />
                                    <DetailField
                                        label="Donation type"
                                        value={campaign?.donation_type}
                                    />
                                    <DetailField
                                        label="Campaign status"
                                        value={campaign?.status}
                                    />
                                    <DetailField
                                        label="Currency"
                                        value={campaign?.currency}
                                    />
                                    {(campaign?.donation_type === "FUND" ||
                                        campaign?.donation_type === "BOTH") && (
                                            <>
                                                <DetailField
                                                    label="Target funds"
                                                    value={`${campaign.currency || "NPR"} ${formatAmount(campaign.goal_amount)}`}
                                                />
                                                <DetailField
                                                    label="Funds collected"
                                                    value={`${campaign.currency || "NPR"} ${formatAmount(campaign.collected_amount)}`}
                                                />
                                            </>
                                        )}
                                    {(campaign?.donation_type === "ITEM" ||
                                        campaign?.donation_type === "BOTH") && (
                                            <>
                                                <DetailField
                                                    label="Target items"
                                                    value={
                                                        campaign.goal_quantity !== null
                                                            ? `${formatAmount(campaign.goal_quantity)} ${campaign.goal_item_name?.trim() || "items"}`
                                                            : "Not specified"
                                                    }
                                                />
                                                <DetailField
                                                    label="Items collected"
                                                    value={`${formatAmount(campaign.collected_quantity)} ${campaign.goal_item_name?.trim() || "items"}`}
                                                />
                                                <DetailField
                                                    label="Goal item name"
                                                    value={campaign.goal_item_name}
                                                />
                                            </>
                                        )}
                                    <DetailField
                                        label="Start date"
                                        value={formatDate(campaign?.start_date)}
                                        icon={CalendarDays}
                                    />
                                    <DetailField
                                        label="End date"
                                        value={formatDate(campaign?.end_date)}
                                        icon={CalendarDays}
                                    />
                                    <div className="sm:col-span-2">
                                        <DetailField
                                            label="Description"
                                            value={campaign?.description}
                                            icon={FileText}
                                        />
                                    </div>
                                    <DetailField
                                        label="Created at"
                                        value={formatDate(campaign?.created_at)}
                                        icon={CalendarDays}
                                    />
                                    <DetailField
                                        label="Created by"
                                        value={
                                            campaign?.created_by
                                                ? getPersonName(campaign.created_by)
                                                : null
                                        }
                                    />
                                    <DetailField
                                        label="Creator email"
                                        value={campaign?.created_by?.email}
                                        icon={Mail}
                                    />
                                    <DetailField
                                        label="Reviewed by"
                                        value={
                                            campaign?.reviewed_by
                                                ? getPersonName(campaign.reviewed_by)
                                                : null
                                        }
                                    />
                                    <DetailField
                                        label="Reviewer email"
                                        value={campaign?.reviewed_by?.email}
                                        icon={Mail}
                                    />
                                </div>
                            </div>
                        </section>

                        <section>
                            <SectionHeading
                                title="NGO information"
                                description="The organization responsible for this campaign."
                                icon={ShieldCheck}
                            />

                            <div className="space-y-4">
                                <div className="flex items-center gap-4 rounded-xl border border-[#E8EDE4] bg-white/70 p-4">
                                    <MediaImage
                                        src={ngo?.ngo_logo}
                                        alt={ngo?.name || "NGO"}
                                        fallback={<ShieldCheck size={28} />}
                                        className="h-20 w-20 shrink-0 rounded-xl border border-[#E1E9DC] object-cover"
                                    />

                                    <div className="min-w-0">
                                        <p className="break-words text-base font-bold text-[#183B2A]">
                                            {ngo?.name || "Not available"}
                                        </p>
                                        <p className="mt-1 break-words text-xs text-[#718071]">
                                            Registration No:{" "}
                                            {ngo?.registration_number || "Not available"}
                                        </p>
                                        {ngo?.status && (
                                            <div className="mt-2">
                                                <StatusBadge status={ngo.status} />
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="grid gap-3 sm:grid-cols-2">
                                    <DetailField
                                        label="NGO ID"
                                        value={ngo?.id}
                                        icon={Hash}
                                    />
                                    <DetailField
                                        label="Registration number"
                                        value={ngo?.registration_number}
                                        icon={FileText}
                                    />
                                    <DetailField
                                        label="NGO status"
                                        value={ngo?.status}
                                    />
                                    <DetailField
                                        label="Active"
                                        value={
                                            ngo
                                                ? ngo.is_active
                                                    ? "Yes"
                                                    : "No"
                                                : null
                                        }
                                    />
                                    <DetailField
                                        label="Email"
                                        value={ngo?.email}
                                        icon={Mail}
                                    />
                                    <DetailField
                                        label="Phone"
                                        value={ngo?.phone}
                                        icon={Phone}
                                    />
                                    <div className="sm:col-span-2">
                                        <DetailField
                                            label="Address"
                                            value={ngo?.address}
                                            icon={MapPin}
                                        />
                                    </div>
                                    <div className="sm:col-span-2">
                                        <DetailField
                                            label="Description"
                                            value={ngo?.description}
                                            icon={FileText}
                                        />
                                    </div>
                                    <DetailField
                                        label="Registered at"
                                        value={formatDate(ngo?.created_at)}
                                        icon={CalendarDays}
                                    />
                                    <DetailField
                                        label="Document count"
                                        value={ngo?.document_count}
                                        icon={FileText}
                                    />
                                    <DetailField
                                        label="Membership count"
                                        value={ngo?.membership_count}
                                        icon={User}
                                    />
                                    <DetailField
                                        label="Registered by"
                                        value={
                                            ngo?.created_by
                                                ? getPersonName(ngo.created_by)
                                                : null
                                        }
                                    />
                                    <DetailField
                                        label="Registration email"
                                        value={ngo?.created_by?.email}
                                        icon={Mail}
                                    />
                                    <DetailField
                                        label="Reviewed by"
                                        value={
                                            ngo?.reviewed_by
                                                ? getPersonName(ngo.reviewed_by)
                                                : null
                                        }
                                    />
                                    <DetailField
                                        label="Reviewer email"
                                        value={ngo?.reviewed_by?.email}
                                        icon={Mail}
                                    />
                                </div>
                            </div>
                        </section>

                        {donation.donation_type === "FUND" && (
                            <section>
                                <SectionHeading
                                    title="Payment information"
                                    description="Payment transactions associated with this donation."
                                    icon={CreditCard}
                                />

                                <div className="mb-3 grid gap-3 sm:grid-cols-2">
                                    <DetailField
                                        label="Total successful payments"
                                        value={`${payments[0]?.currency || campaign?.currency || "NPR"} ${formatAmount(totalPaid)}`}
                                        icon={Wallet}
                                    />
                                    <DetailField
                                        label="Payment records"
                                        value={payments.length}
                                        icon={Hash}
                                    />
                                </div>

                                {payments.length > 0 ? (
                                    <div className="space-y-3">
                                        {payments.map((payment, index) => (
                                            <div
                                                key={`${payment.transaction_uuid}-${index}`}
                                                className="rounded-xl border border-[#E8EDE4] bg-white/70 p-4"
                                            >
                                                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                                                    <h4 className="font-bold text-[#183B2A]">
                                                        Payment #{index + 1}
                                                    </h4>
                                                    <StatusBadge status={payment.status} />
                                                </div>

                                                <div className="grid gap-3 sm:grid-cols-2">
                                                    <DetailField
                                                        label="Amount"
                                                        value={`${payment.currency} ${formatAmount(payment.amount)}`}
                                                    />
                                                    <DetailField
                                                        label="Transaction ID"
                                                        value={payment.transaction_id}
                                                    />
                                                    <DetailField
                                                        label="Transaction UUID"
                                                        value={payment.transaction_uuid}
                                                    />
                                                    <DetailField
                                                        label="Payment created"
                                                        value={formatDate(payment.created_at)}
                                                        icon={CalendarDays}
                                                    />
                                                    <DetailField
                                                        label="Paid at"
                                                        value={
                                                            payment.paid_at
                                                                ? formatDate(payment.paid_at)
                                                                : null
                                                        }
                                                        icon={Clock3}
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="rounded-xl border border-dashed border-[#DDE8D7] bg-white/60 p-5 text-center text-sm text-[#718071]">
                                        No payment records found for this donation.
                                    </div>
                                )}
                            </section>
                        )}

                        {donation.donation_type === "ITEM" && (
                            <section>
                                <SectionHeading
                                    title="Donated items"
                                    description="Items submitted as part of this donation."
                                    icon={Package}
                                />

                                <div className="mb-3">
                                    <DetailField
                                        label="Total item records"
                                        value={items.length}
                                    />
                                </div>

                                {items.length > 0 ? (
                                    <div className="space-y-3">
                                        {items.map((item) => (
                                            <div
                                                key={item.id}
                                                className="rounded-xl border border-[#E8EDE4] bg-white/70 p-4"
                                            >
                                                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                                                    <h4 className="font-bold text-[#183B2A]">
                                                        {item.item_name}
                                                    </h4>
                                                    <span className="rounded-full bg-[#E5F2E1] px-3 py-1.5 text-xs font-semibold text-[#166534]">
                                                        {item.condition}
                                                    </span>
                                                </div>

                                                <div className="grid gap-3 sm:grid-cols-2">
                                                    <DetailField
                                                        label="Quantity"
                                                        value={`${item.quantity} ${item.unit}`}
                                                        icon={Package}
                                                    />
                                                    <DetailField
                                                        label="Condition"
                                                        value={item.condition}
                                                    />
                                                    <div className="sm:col-span-2">
                                                        <DetailField
                                                            label="Description"
                                                            value={item.description}
                                                            icon={FileText}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="rounded-xl border border-dashed border-[#DDE8D7] bg-white/60 p-5 text-center text-sm text-[#718071]">
                                        No item records found for this donation.
                                    </div>
                                )}
                            </section>
                        )}
                    </div>
                </div>

                <footer className="flex justify-end border-t border-[#E1E9DC] bg-[#F7F9F3] px-5 py-4 sm:px-7">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl bg-[#166534] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#14532D] focus:outline-none focus:ring-4 focus:ring-[#35A45C]/20"
                    >
                        Close
                    </button>
                </footer>
            </section>
        </div>
    );
}
