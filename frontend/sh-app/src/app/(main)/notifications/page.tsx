"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import {
    Bell,
    Check,
    CheckCheck,
    Inbox,
    Sparkles,
    Clock3,
    Filter,
    RotateCcw,
    Trash2,
    RefreshCw,
    AlertTriangle,
    ArrowUpRight,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";
import type { NotificationItem } from "@/types/notification";

import {
    getNotifications,
    toggleAllNotificationsReadStatus,
    toggleNotificationReadStatus,
    deleteNotificationById,
    deleteAllNotifications,
} from "@/services/notificationService";

import { getAuthStatus } from "@/lib/authStatus";
import { useToast } from "@/components/toast/ToastProvider";
import ConfirmationModal from "@/components/common/ConfirmationModal";
import NotificationsDataFetchSkeleton from "@/components/skeleton/main/NotificationsDataFetchSkeleton";

import {
    getNotificationConfiguration,
} from "@/config/notifications-configuration";

type NotificationFilter = "ALL" | "UNREAD" | "READ";

type DeleteModalState =
    | { type: "single"; notification: NotificationItem }
    | { type: "all" }
    | null;

function getErrorMessage(error: unknown): string {
    if (typeof error === "object" && error !== null) {
        const response = error as Record<string, unknown>;

        if (typeof response.message === "string") return response.message;
        if (typeof response.detail === "string") return response.detail;
        if (typeof response.error === "string") return response.error;
    }

    return "Something went wrong. Please try again.";
}

function publishUnreadCount(items: NotificationItem[]) {
    const unreadCount = items.filter(
        (notification) => !notification.is_read
    ).length;

    window.dispatchEvent(
        new CustomEvent("notification-change", {
            detail: { unreadCount },
        })
    );
}

function formatNotificationDate(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();

    if (Number.isNaN(date.getTime())) {
        return "Unknown date";
    }

    const difference = Math.max(0, now.getTime() - date.getTime());

    const minutes = Math.floor(difference / (1000 * 60));
    const hours = Math.floor(difference / (1000 * 60 * 60));
    const days = Math.floor(difference / (1000 * 60 * 60 * 24));

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days === 1) return "Yesterday";
    if (days < 7) return `${days}d ago`;

    return date.toLocaleDateString("en-NP", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

function NotificationsPageHeader() {
    return (
        <header className="mb-10 text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D8E8D4] bg-[#F0F7ED] px-4 py-2 text-sm font-semibold text-[#166534]">
                <Bell size={16} />
                Your Updates
            </span>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-[#183B2A] sm:text-4xl lg:text-5xl">
                Notifications
                <span className="block text-[#29904C]">
                    Stay Connected
                </span>
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-[#647568] sm:text-base">
                Stay informed about your donations, campaigns,
                organization activities, and important updates
                from ShareHope.
            </p>
        </header>
    );
}

export default function NotificationsPage() {
    const router = useRouter();
    const { showToast } = useToast();

    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [activeFilter, setActiveFilter] =
        useState<NotificationFilter>("ALL");

    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [isUpdatingAll, setIsUpdatingAll] = useState(false);

    const [updatingNotificationIds, setUpdatingNotificationIds] =
        useState<Set<number>>(new Set());

    const [openingNotificationIds, setOpeningNotificationIds] =
        useState<Set<number>>(new Set());

    const [deleteModal, setDeleteModal] =
        useState<DeleteModalState>(null);

    const [isDeleting, setIsDeleting] = useState(false);

    const redirectingRef = useRef(false);
    const authCheckCompletedRef = useRef(false);
    const mountedRef = useRef(false);

    // Fetch notifications.
    const loadNotifications = useCallback(async () => {
        if (!getAuthStatus()) {
            if (!redirectingRef.current) {
                redirectingRef.current = true;
                router.replace("/login");
            }

            setIsLoading(true);
            return;
        }

        setIsLoading(true);
        setLoadError(false);

        try {
            const response = await getNotifications();

            if (!mountedRef.current) return;

            setNotifications(response);
            publishUnreadCount(response);
        } catch (error: unknown) {
            if (!mountedRef.current) return;

            setLoadError(true);
            showToast(getErrorMessage(error), "error");
        } finally {
            if (mountedRef.current) {
                setIsLoading(false);
            }
        }
    }, [router, showToast]);

    // Authentication check and initial notification fetch.
    useEffect(() => {
        mountedRef.current = true;

        const checkAuthStatus = () => {
            if (!getAuthStatus()) {
                if (!redirectingRef.current) {
                    redirectingRef.current = true;

                    showToast(
                        "You must be logged in to access your notifications.",
                        "error"
                    );

                    router.replace("/login");
                }

                setIsLoading(true);
                return;
            }

            redirectingRef.current = false;

            if (!authCheckCompletedRef.current) {
                authCheckCompletedRef.current = true;
                void loadNotifications();
            }
        };

        checkAuthStatus();

        window.addEventListener("auth-change", checkAuthStatus);

        return () => {
            mountedRef.current = false;
            window.removeEventListener("auth-change", checkAuthStatus);
        };
    }, [router, showToast, loadNotifications]);

    const unreadCount = notifications.filter(
        (notification) => !notification.is_read
    ).length;

    const readCount = notifications.length - unreadCount;

    const filteredNotifications = useMemo(() => {
        switch (activeFilter) {
            case "UNREAD":
                return notifications.filter(
                    (notification) => !notification.is_read
                );

            case "READ":
                return notifications.filter(
                    (notification) => notification.is_read
                );

            default:
                return notifications;
        }
    }, [notifications, activeFilter]);

    // Open a notification, mark it as read if necessary, then navigate.
    const handleOpenNotification = async (
        notification: NotificationItem,
        href: string
    ) => {
        if (
            openingNotificationIds.has(notification.id) ||
            updatingNotificationIds.has(notification.id) ||
            isUpdatingAll ||
            isDeleting
        ) {
            return;
        }

        // Already read: navigate without making an API request.
        if (notification.is_read) {
            router.push(href);
            return;
        }

        setOpeningNotificationIds((previous) => {
            const updated = new Set(previous);
            updated.add(notification.id);
            return updated;
        });

        try {
            // Only unread notifications reach this API call.
            const response = await toggleNotificationReadStatus(
                notification.id
            );

            const markedAsRead = response.message
                .toLowerCase()
                .includes("marked as read");

            if (!markedAsRead) {
                throw new Error(
                    "Unable to mark this notification as read."
                );
            }

            const updatedNotifications = notifications.map((item) =>
                item.id === notification.id
                    ? { ...item, is_read: true }
                    : item
            );

            setNotifications(updatedNotifications);
            publishUnreadCount(updatedNotifications);

            // Navigate after successfully marking it as read.
            router.push(href);
        } catch (error: unknown) {
            showToast(getErrorMessage(error), "error");
        } finally {
            setOpeningNotificationIds((previous) => {
                const updated = new Set(previous);
                updated.delete(notification.id);
                return updated;
            });
        }
    };

    // Toggle all notifications between read and unread.
    const handleToggleAllReadStatus = async () => {
        if (
            notifications.length === 0 ||
            isUpdatingAll ||
            updatingNotificationIds.size > 0 ||
            openingNotificationIds.size > 0 ||
            isDeleting
        ) {
            return;
        }

        setIsUpdatingAll(true);

        try {
            const response = await toggleAllNotificationsReadStatus();

            const markedAsRead =
                response.message === "All notifications marked as read.";

            const updatedNotifications = notifications.map(
                (notification) => ({
                    ...notification,
                    is_read: markedAsRead,
                })
            );

            setNotifications(updatedNotifications);
            publishUnreadCount(updatedNotifications);

            showToast(
                response.message || "Notification status updated successfully.",
                "success"
            );
        } catch (error: unknown) {
            showToast(getErrorMessage(error), "error");
        } finally {
            setIsUpdatingAll(false);
        }
    };

    // Toggle an individual notification between read and unread.
    const handleToggleNotificationReadStatus = async (
        notificationId: number
    ) => {
        if (
            updatingNotificationIds.has(notificationId) ||
            openingNotificationIds.has(notificationId) ||
            isUpdatingAll ||
            isDeleting
        ) {
            return;
        }

        setUpdatingNotificationIds((previous) => {
            const updated = new Set(previous);
            updated.add(notificationId);
            return updated;
        });

        try {
            const response =
                await toggleNotificationReadStatus(notificationId);

            const markedAsUnread =
                response.message.toLowerCase().includes("unread");

            const markedAsRead =
                response.message.toLowerCase().includes("marked as read");

            if (!markedAsUnread && !markedAsRead) {
                throw new Error(
                    "Unable to determine the updated notification status."
                );
            }

            const updatedNotifications = notifications.map(
                (notification) =>
                    notification.id === notificationId
                        ? {
                            ...notification,
                            is_read: markedAsRead,
                        }
                        : notification
            );

            setNotifications(updatedNotifications);
            publishUnreadCount(updatedNotifications);

            showToast(
                response.message || "Notification status updated successfully.",
                "success"
            );
        } catch (error: unknown) {
            showToast(getErrorMessage(error), "error");
        } finally {
            setUpdatingNotificationIds((previous) => {
                const updated = new Set(previous);
                updated.delete(notificationId);
                return updated;
            });
        }
    };

    // Open individual delete confirmation.
    const handleOpenSingleDeleteModal = (
        notification: NotificationItem
    ) => {
        if (
            isUpdatingAll ||
            updatingNotificationIds.size > 0 ||
            openingNotificationIds.size > 0 ||
            isDeleting
        ) {
            return;
        }

        setDeleteModal({
            type: "single",
            notification,
        });
    };

    // Open delete-all confirmation.
    const handleOpenDeleteAllModal = () => {
        if (
            notifications.length === 0 ||
            isUpdatingAll ||
            updatingNotificationIds.size > 0 ||
            openingNotificationIds.size > 0 ||
            isDeleting
        ) {
            return;
        }

        setDeleteModal({ type: "all" });
    };

    // Close confirmation modal.
    const handleCloseDeleteModal = () => {
        if (isDeleting) return;

        setDeleteModal(null);
    };

    // Delete an individual notification or all notifications.
    const handleConfirmDelete = async () => {
        if (!deleteModal || isDeleting) return;

        setIsDeleting(true);

        try {
            if (deleteModal.type === "single") {
                const response = await deleteNotificationById(
                    deleteModal.notification.id
                );

                const updatedNotifications = notifications.filter(
                    (notification) =>
                        notification.id !== deleteModal.notification.id
                );

                setNotifications(updatedNotifications);
                publishUnreadCount(updatedNotifications);

                showToast(
                    response.message || "Notification deleted successfully.",
                    "success"
                );
            } else {
                const response = await deleteAllNotifications();

                setNotifications([]);
                publishUnreadCount([]);

                showToast(
                    response.message ||
                    "All notifications deleted successfully.",
                    "success"
                );
            }

            setDeleteModal(null);
        } catch (error: unknown) {
            showToast(getErrorMessage(error), "error");
        } finally {
            setIsDeleting(false);
        }
    };

    const filters: {
        label: string;
        value: NotificationFilter;
        count: number;
    }[] = [
            {
                label: "All",
                value: "ALL",
                count: notifications.length,
            },
            {
                label: "Unread",
                value: "UNREAD",
                count: unreadCount,
            },
            {
                label: "Read",
                value: "READ",
                count: readCount,
            },
        ];

    return (
        <>
            <main className="min-h-screen bg-[#FFFCF6] px-5 py-12 sm:px-8 sm:py-16">
                <div className="mx-auto max-w-7xl">
                    <NotificationsPageHeader />

                    {loadError ? (
                        <section className="rounded-3xl border border-dashed border-[#D5E3D0] bg-white px-6 py-16 text-center">
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                                <AlertTriangle size={28} />
                            </div>

                            <h2 className="mt-5 text-xl font-bold text-[#183B2A]">
                                Unable to load notifications
                            </h2>

                            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#647568]">
                                Something went wrong while retrieving your
                                notifications. Please try again.
                            </p>

                            <button
                                type="button"
                                onClick={() => void loadNotifications()}
                                className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#166534] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#14532D] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#35A45C]/20"
                            >
                                <RefreshCw size={16} />
                                Try again
                            </button>
                        </section>
                    ) : isLoading ? (
                        <NotificationsDataFetchSkeleton />
                    ) : (
                        <>
                            {/* Notification Summary */}
                            <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
                                <SummaryCard
                                    icon={Bell}
                                    label="Total Notifications"
                                    value={notifications.length}
                                    iconColor="text-[#166534]"
                                    iconBackground="bg-[#E5F2E1]"
                                />

                                <SummaryCard
                                    icon={Inbox}
                                    label="Unread Notifications"
                                    value={unreadCount}
                                    iconColor="text-orange-600"
                                    iconBackground="bg-orange-50"
                                />

                                <SummaryCard
                                    icon={CheckCheck}
                                    label="Read Notifications"
                                    value={readCount}
                                    iconColor="text-blue-600"
                                    iconBackground="bg-blue-50"
                                />
                            </section>

                            {/* Notification Toolbar */}
                            <section className="mb-6 rounded-3xl border border-[#E5EDE3] bg-white p-4 shadow-sm sm:p-5">
                                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <Filter
                                                size={17}
                                                className="text-[#29904C]"
                                            />

                                            <h2 className="text-base font-bold text-[#183B2A]">
                                                Your Activity
                                            </h2>
                                        </div>

                                        <p className="mt-1 text-xs text-[#829184]">
                                            Manage and keep track of your
                                            notifications.
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={handleToggleAllReadStatus}
                                            disabled={
                                                notifications.length === 0 ||
                                                isUpdatingAll ||
                                                updatingNotificationIds.size > 0 ||
                                                openingNotificationIds.size > 0 ||
                                                isDeleting
                                            }
                                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D8E8D4] bg-[#F0F7ED] px-4 py-2.5 text-sm font-semibold text-[#166534] transition hover:border-[#B8D8B1] hover:bg-[#E5F2E1] disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            <CheckCheck size={16} />

                                            {isUpdatingAll
                                                ? "Updating..."
                                                : unreadCount > 0
                                                    ? "Mark all as read"
                                                    : "Mark all as unread"}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={handleOpenDeleteAllModal}
                                            disabled={
                                                notifications.length === 0 ||
                                                isUpdatingAll ||
                                                updatingNotificationIds.size > 0 ||
                                                openingNotificationIds.size > 0 ||
                                                isDeleting
                                            }
                                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:border-red-300 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            <Trash2 size={16} />
                                            Delete all
                                        </button>
                                    </div>
                                </div>

                                {/* Filters */}
                                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#EDF2E9] pt-4">
                                    {filters.map((filter) => (
                                        <button
                                            key={filter.value}
                                            type="button"
                                            onClick={() =>
                                                setActiveFilter(filter.value)
                                            }
                                            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${activeFilter === filter.value
                                                ? "bg-[#166534] text-white shadow-sm"
                                                : "border border-[#E5EDE3] bg-white text-[#647568] hover:border-[#B8D8B1] hover:bg-[#F0F7ED] hover:text-[#166534]"
                                                }`}
                                        >
                                            {filter.label}

                                            <span
                                                className={`rounded-full px-2 py-0.5 text-xs ${activeFilter === filter.value
                                                    ? "bg-white/20 text-white"
                                                    : "bg-[#F0F7ED] text-[#166534]"
                                                    }`}
                                            >
                                                {filter.count}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </section>

                            {/* Notification List */}
                            <section aria-label="Notifications">
                                {filteredNotifications.length > 0 ? (
                                    <div className="space-y-3">
                                        {filteredNotifications.map(
                                            (notification) => {
                                                const configuration =
                                                    getNotificationConfiguration(
                                                        notification.type,
                                                        notification.user?.role
                                                    );

                                                const href =
                                                    configuration.getHref(
                                                        notification.user?.role
                                                    );

                                                return (
                                                    <NotificationCard
                                                        key={notification.id}
                                                        notification={notification}
                                                        icon={configuration.icon}
                                                        iconColor={configuration.iconColor}
                                                        iconBackground={configuration.iconBackground}
                                                        label={configuration.label}
                                                        isOpening={openingNotificationIds.has(
                                                            notification.id
                                                        )}
                                                        isUpdating={updatingNotificationIds.has(
                                                            notification.id
                                                        )}
                                                        isDeleting={isDeleting}
                                                        onOpen={() =>
                                                            void handleOpenNotification(
                                                                notification,
                                                                href
                                                            )
                                                        }
                                                        onToggleReadStatus={
                                                            handleToggleNotificationReadStatus
                                                        }
                                                        onDelete={
                                                            handleOpenSingleDeleteModal
                                                        }
                                                    />
                                                );
                                            }
                                        )}
                                    </div>
                                ) : (
                                    <div className="rounded-3xl border border-dashed border-[#D5E3D0] bg-white px-6 py-16 text-center">
                                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E5F2E1] text-[#166534]">
                                            <Inbox
                                                size={30}
                                                strokeWidth={1.6}
                                            />
                                        </div>

                                        <h2 className="mt-5 text-xl font-bold text-[#183B2A]">
                                            {activeFilter === "UNREAD"
                                                ? "You're all caught up!"
                                                : activeFilter === "READ"
                                                    ? "No read notifications"
                                                    : "No notifications yet"}
                                        </h2>

                                        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#647568]">
                                            {activeFilter === "UNREAD"
                                                ? "You don't have any unread notifications at the moment."
                                                : activeFilter === "READ"
                                                    ? "Notifications you have already read will appear here."
                                                    : "When there's something new, your notifications will appear here."}
                                        </p>

                                        {activeFilter !== "ALL" && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setActiveFilter("ALL")
                                                }
                                                className="mt-5 rounded-xl bg-[#166534] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#14532D]"
                                            >
                                                View all notifications
                                            </button>
                                        )}
                                    </div>
                                )}
                            </section>

                            {/* Footer Note */}
                            <div className="mt-8 flex items-center justify-center gap-2 text-center text-xs text-[#829184]">
                                <Sparkles
                                    size={14}
                                    className="text-[#29904C]"
                                />

                                <p>
                                    Stay connected with everything happening
                                    on ShareHope.
                                </p>
                            </div>
                        </>
                    )}
                </div>
            </main>

            {/* Delete Confirmation Modal */}
            <ConfirmationModal
                isOpen={deleteModal !== null}
                title={
                    deleteModal?.type === "all"
                        ? "Delete All Notifications?"
                        : "Delete Notification?"
                }
                description={
                    deleteModal?.type === "all"
                        ? "Are you sure you want to delete all your notifications? This will permanently remove every notification from your account. This action cannot be undone."
                        : "Are you sure you want to delete this notification? This action cannot be undone."
                }
                itemName={
                    deleteModal?.type === "single"
                        ? deleteModal.notification.title
                        : deleteModal?.type === "all"
                            ? `${notifications.length} notifications will be deleted`
                            : undefined
                }
                confirmText={
                    deleteModal?.type === "all"
                        ? "Delete All"
                        : "Delete Notification"
                }
                isDeleting={isDeleting}
                onConfirm={handleConfirmDelete}
                onCancel={handleCloseDeleteModal}
            />
        </>
    );
}

function SummaryCard({
    icon: Icon,
    label,
    value,
    iconColor,
    iconBackground,
}: {
    icon: LucideIcon;
    label: string;
    value: number;
    iconColor: string;
    iconBackground: string;
}) {
    return (
        <div className="flex items-center gap-4 rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm transition hover:border-[#C9DFC4] hover:shadow-md">
            <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${iconBackground} ${iconColor}`}
            >
                <Icon size={22} />
            </div>

            <div className="min-w-0">
                <p className="text-xs font-medium text-[#829184] sm:text-sm">
                    {label}
                </p>

                <p className="mt-1 text-2xl font-extrabold tabular-nums text-[#183B2A]">
                    {value}
                </p>
            </div>
        </div>
    );
}

function NotificationCard({
    notification,
    icon: Icon,
    iconColor,
    iconBackground,
    label,
    isOpening,
    isUpdating,
    isDeleting,
    onOpen,
    onToggleReadStatus,
    onDelete,
}: {
    notification: NotificationItem;
    icon: LucideIcon;
    iconColor: string;
    iconBackground: string;
    label: string;
    isOpening: boolean;
    isUpdating: boolean;
    isDeleting: boolean;
    onOpen: () => void;
    onToggleReadStatus: (notificationId: number) => void;
    onDelete: (notification: NotificationItem) => void;
}) {
    const isBusy = isOpening || isUpdating || isDeleting;

    return (
        <article
            className={`group relative flex gap-3 overflow-hidden rounded-2xl border p-4 transition-all duration-200 sm:gap-4 sm:p-5 ${notification.is_read
                ? "border-[#E5EDE3] bg-white hover:border-[#C9DFC4] hover:shadow-md"
                : "border-[#D4E8CE] bg-[#F8FCF5] shadow-sm hover:border-[#B8D8B1] hover:shadow-md"
                }`}
        >
            {/* Unread Indicator */}
            {!notification.is_read && (
                <span
                    className="absolute bottom-0 left-0 top-0 w-1 bg-[#29904C]"
                    aria-label="Unread notification"
                />
            )}

            {/* Notification Icon */}
            <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 ${iconBackground} ${iconColor}`}
            >
                <Icon size={21} strokeWidth={1.8} />
            </div>

            {/* Clickable Notification Content */}
            <button
                type="button"
                onClick={onOpen}
                disabled={isBusy}
                className="min-w-0 flex-1 cursor-pointer text-left disabled:cursor-wait"
                aria-label={`Open notification: ${notification.title}`}
            >
                <div className="flex flex-wrap items-center gap-2">
                    <h3
                        className={`break-words text-sm transition-colors sm:text-base ${notification.is_read
                            ? "font-semibold text-[#183B2A]"
                            : "font-bold text-[#183B2A]"
                            } group-hover:text-[#166534]`}
                    >
                        {notification.title}
                    </h3>

                    {!notification.is_read && (
                        <span className="h-2 w-2 shrink-0 rounded-full bg-[#29904C]" />
                    )}

                    {isOpening && (
                        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#29904C] border-t-transparent" />
                    )}

                    <ArrowUpRight
                        size={15}
                        className="shrink-0 text-[#829184] opacity-0 transition group-hover:opacity-100"
                    />
                </div>

                <p className="mt-1.5 text-xs leading-6 text-[#647568] sm:text-sm">
                    {notification.message}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                    <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${iconBackground} ${iconColor}`}
                    >
                        {label}
                    </span>

                    <span className="inline-flex items-center gap-1.5 text-xs text-[#829184]">
                        <Clock3 size={13} />
                        {formatNotificationDate(notification.created_at)}
                    </span>
                </div>
            </button>

            {/* Notification Actions */}
            <div className="flex shrink-0 items-start gap-2">
                {/* Toggle Read / Unread */}
                <button
                    type="button"
                    onClick={() => onToggleReadStatus(notification.id)}
                    disabled={isBusy}
                    title={
                        notification.is_read
                            ? "Mark as unread"
                            : "Mark as read"
                    }
                    aria-label={
                        notification.is_read
                            ? `Mark ${notification.title} as unread`
                            : `Mark ${notification.title} as read`
                    }
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D8E8D4] bg-white text-[#166534] transition hover:border-[#166534] hover:bg-[#166534] hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#35A45C]/20 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {isUpdating ? (
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#166534] border-t-transparent" />
                    ) : notification.is_read ? (
                        <RotateCcw size={16} />
                    ) : (
                        <Check size={17} />
                    )}
                </button>

                {/* Delete Notification */}
                <button
                    type="button"
                    onClick={() => onDelete(notification)}
                    disabled={isBusy}
                    title="Delete notification"
                    aria-label={`Delete ${notification.title}`}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-red-100 bg-white text-red-500 transition hover:border-red-500 hover:bg-red-500 hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <Trash2 size={16} />
                </button>
            </div>
        </article>
    );
}