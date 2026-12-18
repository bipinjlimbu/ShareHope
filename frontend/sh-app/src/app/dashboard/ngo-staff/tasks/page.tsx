"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import type {
    NGOStaffAssignment,
    Donation,
    DonationItemList,
} from "@/types/donation";

import {
    getAssignedTasks,
    getDonationItems,
    markItemDonationReceived,
    acceptItemDonation,
    rejectItemDonation,
    markItemDonationDamaged,
} from "@/services/donationService";

import AssignedTasksSkeleton from "@/components/skeleton/ngo-staff/AssignedTasksSkeleton";
import DonationDetailsModal from "@/components/dashboard/DonationDetailsModal";

import {
    CalendarDays,
    CheckCircle2,
    Clock3,
    Layers3,
    Package,
    Search,
    Filter,
    ArrowUpDown,
    ClipboardList,
    UserRound,
    Eye,
    ImagePlus,
    X,
    Ban,
} from "lucide-react";

function ReceiptBadge({ isReceived }: { isReceived: boolean }) {
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${isReceived
                ? "border-green-200 bg-green-50 text-green-700"
                : "border-amber-200 bg-amber-50 text-amber-700"
                }`}
        >
            {isReceived ? (
                <CheckCircle2 size={13} />
            ) : (
                <Clock3 size={13} />
            )}

            {isReceived ? "Received" : "Awaiting Collection"}
        </span>
    );
}

export default function StaffTasksPage() {
    const evidenceInputRef = useRef<HTMLInputElement>(null);

    const [tasks, setTasks] = useState<NGOStaffAssignment[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const [updatingTaskId, setUpdatingTaskId] = useState<number | null>(null);
    const [verificationTaskId, setVerificationTaskId] = useState<number | null>(
        null
    );

    const [verificationNotes, setVerificationNotes] = useState("");
    const [evidenceImage, setEvidenceImage] = useState<File | null>(null);

    const [searchTerm, setSearchTerm] = useState("");
    const [receiptFilter, setReceiptFilter] = useState("ALL");
    const [sortOrder, setSortOrder] = useState("NEWEST");

    const [selectedDonation, setSelectedDonation] = useState<Donation | null>(
        null
    );
    const [selectedItems, setSelectedItems] = useState<DonationItemList>([]);
    const [detailsLoading, setDetailsLoading] = useState(false);
    const [detailsError, setDetailsError] = useState("");

    useEffect(() => {
        let isMounted = true;

        async function fetchTasks() {
            try {
                setLoading(true);
                setError("");

                const data = await getAssignedTasks();

                if (isMounted) {
                    setTasks(data);
                }
            } catch (error: unknown) {
                if (isMounted) {
                    setError(
                        error instanceof Error
                            ? error.message
                            : "Failed to load assigned tasks. Please try again."
                    );
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        }

        fetchTasks();

        return () => {
            isMounted = false;
        };
    }, []);

    const eligibleTasks = tasks.filter(
        (task) =>
            task.donation.donation_type === "ITEM" &&
            (task.donation.status === "SUBMITTED" ||
                task.donation.status === "RECEIVED")
    );

    const receivedTasks = eligibleTasks.filter((task) => task.is_received);
    const pendingTasks = eligibleTasks.filter((task) => !task.is_received);
    const itemTasks = eligibleTasks;

    const filteredTasks = useMemo(() => {
        let result = tasks.filter(
            (task) =>
                task.donation.donation_type === "ITEM" &&
                (task.donation.status === "SUBMITTED" ||
                    task.donation.status === "RECEIVED")
        );

        if (receiptFilter === "PENDING") {
            result = result.filter((task) => !task.is_received);
        }

        if (receiptFilter === "RECEIVED") {
            result = result.filter((task) => task.is_received);
        }

        if (searchTerm.trim()) {
            const search = searchTerm.toLowerCase().trim();

            result = result.filter((task) => {
                const donation = task.donation;

                const itemNames = (donation.items || [])
                    .map((item) => item.item_name)
                    .join(" ");

                return [
                    donation.reference_number,
                    donation.campaign?.title,
                    donation.donor_name,
                    donation.donor_email,
                    itemNames,
                ].some((value) => value?.toLowerCase().includes(search));
            });
        }

        result.sort((a, b) => {
            const dateA = new Date(a.assigned_at).getTime();
            const dateB = new Date(b.assigned_at).getTime();

            return sortOrder === "NEWEST"
                ? dateB - dateA
                : dateA - dateB;
        });

        return result;
    }, [tasks, receiptFilter, searchTerm, sortOrder]);

    function resetVerification() {
        setVerificationTaskId(null);
        setVerificationNotes("");
        setEvidenceImage(null);
        setActionError("");

        if (evidenceInputRef.current) {
            evidenceInputRef.current.value = "";
        }
    }

    async function handleMarkReceived(task: NGOStaffAssignment) {
        if (updatingTaskId !== null || task.is_received) {
            return;
        }

        if (task.donation.donation_type !== "ITEM") {
            setActionError("Only item donations can be marked as received.");
            return;
        }

        try {
            setUpdatingTaskId(task.id);
            setActionError("");
            setSuccessMessage("");

            await markItemDonationReceived(task.donation.id, {
                is_received: true,
            });

            setTasks((previous) =>
                previous.map((record) =>
                    record.id === task.id
                        ? { ...record, is_received: true }
                        : record
                )
            );

            setSuccessMessage("Item donation marked as received successfully.");
        } catch (error: unknown) {
            setActionError(
                error instanceof Error
                    ? error.message
                    : "Failed to mark donation as received. Please try again."
            );
        } finally {
            setUpdatingTaskId(null);
        }
    }

    function handleOpenVerification(taskId: number) {
        setVerificationTaskId(taskId);
        setVerificationNotes("");
        setEvidenceImage(null);
        setActionError("");
        setSuccessMessage("");

        if (evidenceInputRef.current) {
            evidenceInputRef.current.value = "";
        }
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

    async function handleVerifyItemDonation(task: NGOStaffAssignment) {
        if (updatingTaskId !== null) {
            return;
        }

        if (!evidenceImage) {
            setActionError("Please upload an evidence image before accepting.");
            return;
        }

        try {
            setUpdatingTaskId(task.id);
            setActionError("");
            setSuccessMessage("");

            await acceptItemDonation(task.donation.id, {
                notes: verificationNotes.trim() || undefined,
                evidence_image: evidenceImage,
            });

            setTasks((previous) =>
                previous.filter((record) => record.id !== task.id)
            );

            resetVerification();
            setSuccessMessage("Item donation verified successfully.");
        } catch (error: unknown) {
            setActionError(
                error instanceof Error
                    ? error.message
                    : "Failed to verify item donation. Please try again."
            );
        } finally {
            setUpdatingTaskId(null);
        }
    }

    async function handleRejectItemDonation(task: NGOStaffAssignment) {
        if (updatingTaskId !== null) {
            return;
        }

        try {
            setUpdatingTaskId(task.id);
            setActionError("");
            setSuccessMessage("");

            await rejectItemDonation(task.donation.id, {
                notes: verificationNotes.trim() || undefined,
                evidence_image: evidenceImage || undefined,
            });

            setTasks((previous) =>
                previous.filter((record) => record.id !== task.id)
            );

            resetVerification();
            setSuccessMessage("Item donation rejected successfully.");
        } catch (error: unknown) {
            setActionError(
                error instanceof Error
                    ? error.message
                    : "Failed to reject item donation. Please try again."
            );
        } finally {
            setUpdatingTaskId(null);
        }
    }

    async function handleMarkItemDonationDamaged(
        task: NGOStaffAssignment
    ) {
        if (updatingTaskId !== null) {
            return;
        }

        if (!evidenceImage) {
            setActionError(
                "Please upload an evidence image before marking the donation as damaged."
            );
            return;
        }

        try {
            setUpdatingTaskId(task.id);
            setActionError("");
            setSuccessMessage("");

            await markItemDonationDamaged(task.donation.id, {
                notes: verificationNotes.trim() || undefined,
                evidence_image: evidenceImage,
            });

            setTasks((previous) =>
                previous.filter((record) => record.id !== task.id)
            );

            resetVerification();
            setSuccessMessage("Item donation marked as damaged successfully.");
        } catch (error: unknown) {
            setActionError(
                error instanceof Error
                    ? error.message
                    : "Failed to mark item donation as damaged. Please try again."
            );
        } finally {
            setUpdatingTaskId(null);
        }
    }

    async function handleViewDetails(donation: Donation) {
        setSelectedDonation(donation);
        setSelectedItems([]);
        setDetailsError("");
        setDetailsLoading(true);

        try {
            const itemsData = await getDonationItems(donation.id);
            setSelectedItems(itemsData);
        } catch (error: unknown) {
            setDetailsError(
                error instanceof Error
                    ? error.message
                    : "Failed to load donation item details."
            );
        } finally {
            setDetailsLoading(false);
        }
    }

    function handleCloseDetails() {
        setSelectedDonation(null);
        setSelectedItems([]);
        setDetailsError("");
        setDetailsLoading(false);
    }

    if (loading) {
        return <AssignedTasksSkeleton />;
    }

    return (
        <main className="min-h-screen w-full bg-[#FFFCF6] px-1.5 py-3 sm:px-2.5 sm:py-4 lg:px-3 xl:px-4 2xl:px-5">
            <div className="mx-auto w-full max-w-[1600px] space-y-6">
                <div className="rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm sm:p-7 lg:p-8">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                        <div className="min-w-0">
                            <h1 className="text-3xl font-bold tracking-tight text-[#183B2A] sm:text-4xl">
                                My Assigned Tasks
                            </h1>

                            <p className="mt-2 text-sm text-[#647568] sm:text-base">
                                View and manage the donation collection tasks assigned to you.
                            </p>
                        </div>

                        <div className="flex items-center gap-3 rounded-xl border border-[#D8E8D4] bg-[#F5F9F2] px-5 py-3.5">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E5F2E1] text-[#166534]">
                                <Layers3 size={19} />
                            </div>

                            <div>
                                <p className="text-xl font-bold leading-6 text-[#183B2A]">
                                    {eligibleTasks.length.toLocaleString("en-NP")}
                                </p>

                                <p className="mt-0.5 whitespace-nowrap text-xs text-[#647568]">
                                    Total assigned tasks
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                        {
                            label: "Total Tasks",
                            value: eligibleTasks.length,
                            icon: Layers3,
                        },
                        {
                            label: "Item Donations",
                            value: itemTasks.length,
                            icon: Package,
                        },
                        {
                            label: "Awaiting Collection",
                            value: pendingTasks.length,
                            icon: Clock3,
                        },
                        {
                            label: "Items Received",
                            value: receivedTasks.length,
                            icon: CheckCircle2,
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
                    <div className="flex flex-col gap-3">
                        <div>
                            <h2 className="text-lg font-bold text-[#183B2A]">
                                Assigned Task Records
                            </h2>

                            <p className="mt-1 text-sm text-[#829184]">
                                All donation collection tasks assigned to your account.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            <div className="relative sm:col-span-2 lg:col-span-1">
                                <Search
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#829184]"
                                    size={18}
                                />

                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="Search tasks..."
                                    className="w-full rounded-xl border border-[#DDE7D9] bg-[#FFFCF6] py-2.5 pl-10 pr-4 text-sm text-[#183B2A] outline-none transition placeholder:text-[#829184] focus:border-[#29904C] focus:ring-2 focus:ring-[#29904C]/10"
                                />
                            </div>

                            <div className="relative">
                                <Filter
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#829184]"
                                    size={16}
                                />

                                <select
                                    value={receiptFilter}
                                    onChange={(e) => setReceiptFilter(e.target.value)}
                                    className="w-full appearance-none rounded-xl border border-[#DDE7D9] bg-[#FFFCF6] py-2.5 pl-9 pr-4 text-sm text-[#183B2A] outline-none transition focus:border-[#29904C] focus:ring-2 focus:ring-[#29904C]/10"
                                >
                                    <option value="ALL">All Tasks</option>
                                    <option value="PENDING">Awaiting Collection</option>
                                    <option value="RECEIVED">Received</option>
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
                                    <option value="NEWEST">Newest Assigned</option>
                                    <option value="OLDEST">Oldest Assigned</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {actionError && (
                        <div className="mt-4 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                            {actionError}
                        </div>
                    )}

                    {successMessage && (
                        <div className="mt-4 rounded-xl border border-green-100 bg-green-50 p-4 text-sm text-green-700">
                            {successMessage}
                        </div>
                    )}

                    <div className="mt-5 space-y-4">
                        {error ? (
                            <div className="rounded-xl border border-red-100 bg-red-50 p-5 text-center text-sm text-red-700">
                                {error}
                            </div>
                        ) : filteredTasks.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-[#D5E3D0] bg-[#FAFCF8] p-10 text-center">
                                <ClipboardList
                                    size={30}
                                    className="mx-auto text-[#29904C]"
                                />

                                <p className="mt-3 text-sm font-semibold text-[#183B2A]">
                                    No assigned tasks found
                                </p>

                                <p className="mt-1 text-xs text-[#829184]">
                                    {eligibleTasks.length === 0
                                        ? "You do not have any pending donation tasks assigned yet."
                                        : "Try changing your search or filters."}
                                </p>
                            </div>
                        ) : (
                            filteredTasks.map((task) => {
                                const donation = task.donation;
                                const items = donation.items || [];
                                const isUpdating = updatingTaskId === task.id;
                                const isVerifying = verificationTaskId === task.id;

                                return (
                                    <div
                                        key={task.id}
                                        className="group overflow-hidden rounded-2xl border border-[#E5EDE3] bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#C9DFC4] hover:shadow-md"
                                    >
                                        <div className="p-4 sm:p-5 lg:p-6">
                                            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                                <div className="min-w-0">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="text-sm font-bold text-[#183B2A]">
                                                            {donation.reference_number}
                                                        </span>

                                                        <ReceiptBadge
                                                            isReceived={task.is_received}
                                                        />
                                                    </div>

                                                    <h3 className="mt-3 text-lg font-bold text-[#183B2A] sm:text-xl">
                                                        {donation.campaign?.title ||
                                                            "Untitled Campaign"}
                                                    </h3>

                                                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[#829184]">
                                                        <span className="inline-flex items-center gap-1.5">
                                                            <CalendarDays size={14} />
                                                            Assigned{" "}
                                                            {new Date(
                                                                task.assigned_at
                                                            ).toLocaleDateString(
                                                                "en-NP",
                                                                {
                                                                    month: "short",
                                                                    day: "2-digit",
                                                                    year: "numeric",
                                                                }
                                                            )}
                                                        </span>

                                                        <span className="inline-flex items-center gap-1.5">
                                                            <UserRound size={14} />
                                                            {donation.is_anonymous
                                                                ? "Anonymous Donor"
                                                                : donation.donor_name ||
                                                                "Unknown Donor"}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="flex shrink-0 items-center gap-2 self-start rounded-xl bg-[#F1F7ED] px-3 py-2 text-xs font-semibold text-[#166534]">
                                                    <Package size={15} />
                                                    Item Donation
                                                </div>
                                            </div>

                                            <div className="mt-5 rounded-xl border border-[#E5EDE3] bg-[#F7FAF5] p-4 sm:p-5">
                                                <div className="mb-3 flex items-center justify-between gap-3">
                                                    <p className="text-xs font-semibold uppercase tracking-wide text-[#647568]">
                                                        Items to Collect
                                                    </p>

                                                    <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-[#166534]">
                                                        {items.length}{" "}
                                                        {items.length === 1
                                                            ? "Item"
                                                            : "Items"}
                                                    </span>
                                                </div>

                                                {items.length > 0 ? (
                                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                                        {items.map((item) => (
                                                            <div
                                                                key={item.id}
                                                                className="flex items-start justify-between gap-3 rounded-xl border border-[#E5EDE3] bg-white p-3"
                                                            >
                                                                <div className="flex min-w-0 gap-3">
                                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E5F2E1] text-[#166534]">
                                                                        <Package size={19} />
                                                                    </div>

                                                                    <div className="min-w-0">
                                                                        <p className="break-words text-sm font-semibold text-[#183B2A]">
                                                                            {item.item_name}
                                                                        </p>

                                                                        <p className="mt-1 text-xs text-[#647568]">
                                                                            Quantity:{" "}
                                                                            {item.quantity}{" "}
                                                                            {item.unit}
                                                                        </p>

                                                                        {item.description && (
                                                                            <p className="mt-1 break-words text-xs text-[#829184]">
                                                                                {item.description}
                                                                            </p>
                                                                        )}
                                                                    </div>
                                                                </div>

                                                                <span className="shrink-0 rounded-lg bg-[#F1F7ED] px-2.5 py-1 text-xs font-semibold text-[#166534]">
                                                                    {item.condition}
                                                                </span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <p className="text-sm text-[#829184]">
                                                        No item details are available for this donation.
                                                    </p>
                                                )}
                                            </div>

                                            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                                <div className="rounded-xl border border-[#E5EDE3] bg-white p-3">
                                                    <p className="text-xs font-medium text-[#829184]">
                                                        Donation Reference
                                                    </p>

                                                    <p className="mt-1 break-all text-sm font-semibold text-[#526B56]">
                                                        {donation.reference_number}
                                                    </p>
                                                </div>

                                                <div className="rounded-xl border border-[#E5EDE3] bg-white p-3">
                                                    <p className="text-xs font-medium text-[#829184]">
                                                        Collection Status
                                                    </p>

                                                    <div className="mt-1">
                                                        <ReceiptBadge
                                                            isReceived={task.is_received}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="border-t border-[#E8EDE4] bg-[#FAFCF8] px-4 py-3 sm:px-5">
                                            <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                                                <p className="shrink-0 text-xs text-[#829184]">
                                                    Task ID: #{task.id}
                                                </p>

                                                <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
                                                    {isVerifying && (
                                                        <div className="flex min-w-0 flex-1 items-center gap-2">
                                                            <input
                                                                type="text"
                                                                value={verificationNotes}
                                                                onChange={(e) =>
                                                                    setVerificationNotes(
                                                                        e.target.value
                                                                    )
                                                                }
                                                                placeholder="Enter verification notes..."
                                                                disabled={isUpdating}
                                                                className="min-w-0 flex-1 rounded-xl border border-[#DDE7D9] bg-white px-3 py-2.5 text-sm text-[#183B2A] outline-none transition placeholder:text-[#829184] focus:border-[#29904C] focus:ring-2 focus:ring-[#29904C]/10"
                                                            />

                                                            <input
                                                                ref={evidenceInputRef}
                                                                type="file"
                                                                accept="image/*"
                                                                onChange={
                                                                    handleEvidenceImageChange
                                                                }
                                                                className="hidden"
                                                            />

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    evidenceInputRef.current?.click()
                                                                }
                                                                disabled={isUpdating}
                                                                title={
                                                                    evidenceImage
                                                                        ? evidenceImage.name
                                                                        : "Upload evidence image"
                                                                }
                                                                className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition disabled:cursor-not-allowed disabled:opacity-50 ${evidenceImage
                                                                    ? "border-green-300 bg-green-50 text-green-700"
                                                                    : "border-[#DDE7D9] bg-white text-[#166534] hover:border-[#29904C] hover:bg-[#F1F7ED]"
                                                                    }`}
                                                            >
                                                                <ImagePlus size={19} />
                                                            </button>
                                                        </div>
                                                    )}

                                                    {isVerifying && (
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleVerifyItemDonation(
                                                                        task
                                                                    )
                                                                }
                                                                disabled={
                                                                    isUpdating ||
                                                                    !evidenceImage
                                                                }
                                                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#166534] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#14532D] disabled:cursor-not-allowed disabled:opacity-50"
                                                            >
                                                                <CheckCircle2 size={16} />
                                                                {isUpdating
                                                                    ? "Accepting..."
                                                                    : "Accept"}
                                                            </button>

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleMarkItemDonationDamaged(
                                                                        task
                                                                    )
                                                                }
                                                                disabled={
                                                                    isUpdating ||
                                                                    !evidenceImage
                                                                }
                                                                className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-700 transition hover:border-amber-300 hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50"
                                                            >
                                                                <Ban size={16} />
                                                                {isUpdating
                                                                    ? "Processing..."
                                                                    : "Damaged"}
                                                            </button>

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleRejectItemDonation(
                                                                        task
                                                                    )
                                                                }
                                                                disabled={isUpdating}
                                                                className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:border-red-300 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                                                            >
                                                                <X size={16} />
                                                                {isUpdating
                                                                    ? "Rejecting..."
                                                                    : "Reject"}
                                                            </button>

                                                            <button
                                                                type="button"
                                                                onClick={resetVerification}
                                                                disabled={isUpdating}
                                                                title="Cancel verification"
                                                                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#DDE7D9] bg-white text-[#647568] transition hover:bg-[#F1F7ED] disabled:cursor-not-allowed disabled:opacity-50"
                                                            >
                                                                <X size={16} />
                                                            </button>
                                                        </div>
                                                    )}

                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleViewDetails(
                                                                    donation
                                                                )
                                                            }
                                                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DDE7D9] bg-white px-4 py-2.5 text-sm font-semibold text-[#166534] transition hover:border-[#166534] hover:bg-[#F1F7ED]"
                                                        >
                                                            <Eye size={16} />
                                                            View Details
                                                        </button>

                                                        {!task.is_received ? (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleMarkReceived(
                                                                        task
                                                                    )
                                                                }
                                                                disabled={
                                                                    updatingTaskId !==
                                                                    null
                                                                }
                                                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#166534] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#14532D] disabled:cursor-not-allowed disabled:opacity-50"
                                                            >
                                                                <CheckCircle2 size={16} />
                                                                {isUpdating
                                                                    ? "Updating..."
                                                                    : "Mark Received"}
                                                            </button>
                                                        ) : !isVerifying ? (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleOpenVerification(
                                                                        task.id
                                                                    )
                                                                }
                                                                disabled={
                                                                    updatingTaskId !==
                                                                    null
                                                                }
                                                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#166534] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#14532D] disabled:cursor-not-allowed disabled:opacity-50"
                                                            >
                                                                <CheckCircle2 size={16} />
                                                                Verify Donation
                                                            </button>
                                                        ) : null}
                                                    </div>
                                                </div>
                                            </div>

                                            {isVerifying && evidenceImage && (
                                                <p
                                                    className="mt-2 text-right text-xs text-green-700"
                                                    title={evidenceImage.name}
                                                >
                                                    Selected: {evidenceImage.name}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    <p className="mt-5 text-center text-xs text-[#829184]">
                        Showing {filteredTasks.length} of {eligibleTasks.length} assigned tasks.
                    </p>
                </div>
            </div>

            {selectedDonation && (
                <>
                    {detailsError ? (
                        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#102719]/55 p-4 backdrop-blur-sm">
                            <div className="w-full max-w-md rounded-2xl border border-[#E1E9DC] bg-[#FFFCF6] p-6 shadow-2xl">
                                <h2 className="text-lg font-bold text-[#183B2A]">
                                    Unable to load donation details
                                </h2>

                                <p className="mt-2 text-sm leading-6 text-red-600">
                                    {detailsError}
                                </p>

                                <div className="mt-5 flex justify-end">
                                    <button
                                        type="button"
                                        onClick={handleCloseDetails}
                                        className="rounded-xl bg-[#166534] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#14532D]"
                                    >
                                        Close
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <DonationDetailsModal
                            donation={selectedDonation}
                            payments={[]}
                            items={selectedItems}
                            loading={detailsLoading}
                            onClose={handleCloseDetails}
                        />
                    )}
                </>
            )}
        </main>
    );
}