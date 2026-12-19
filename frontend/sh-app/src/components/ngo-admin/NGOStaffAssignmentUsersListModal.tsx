"use client";

import { useEffect, useState } from "react";

import {
    Search,
    UserRound,
    X,
    LoaderCircle,
    CheckCircle2,
} from "lucide-react";

import type { User } from "@/types/user";

import { getNGOStaff } from "@/services/ngoService";
import { assignStaff } from "@/services/donationService";

import NGOStaffAssignmentUsersListModalSkeleton from "@/components/skeleton/ngo-admin/NGOStaffAssignmentUsersListModalSkeleton";

interface StaffAssignmentUsersListModalProps {
    donationId: number;
    referenceNumber: string;
    onAssigned: () => void;
    onClose: () => void;
}

export default function NGOStaffAssignmentUsersListModal({
    donationId,
    referenceNumber,
    onAssigned,
    onClose,
}: StaffAssignmentUsersListModalProps) {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchQuery, setSearchQuery] = useState("");

    const [assigningUserId, setAssigningUserId] = useState<number | null>(null);
    const [assignedUserId, setAssignedUserId] = useState<number | null>(null);
    const [actionMessage, setActionMessage] = useState("");
    const [actionError, setActionError] = useState("");

    useEffect(() => {
        let isMounted = true;

        async function fetchUsers() {
            try {
                setLoading(true);
                setError("");

                const data = await getNGOStaff();

                if (isMounted) {
                    setUsers(
                        data
                            .filter(
                                (membership) =>
                                    membership.is_active &&
                                    membership.user.role === "NGO_STAFF"
                            )
                            .map((membership) => membership.user)
                    );
                }
            } catch {
                if (isMounted) {
                    setError("Failed to load staff members. Please try again.");
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        }

        fetchUsers();

        return () => {
            isMounted = false;
        };
    }, []);

    const handleAssignStaff = async (user: User) => {
        try {
            setAssigningUserId(user.id);
            setActionError("");
            setActionMessage("");

            const response = await assignStaff(donationId, {
                user_id: user.id,
            });

            setAssignedUserId(user.id);
            setActionMessage(response.message);

            onAssigned();
        } catch (error: unknown) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Failed to assign staff. Please try again.";

            setActionError(message);
        } finally {
            setAssigningUserId(null);
        }
    };

    const filteredUsers = users.filter((user) => {
        const fullName = `${user.first_name} ${user.last_name}`.trim();

        const searchableText =
            `${fullName} ${user.username} ${user.email}`.toLowerCase();

        return searchableText.includes(searchQuery.trim().toLowerCase());
    });

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm sm:p-5"
            onClick={onClose}
        >
            <div
                className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#E5EDE3] bg-white shadow-2xl"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="flex items-start justify-between gap-4 border-b border-[#EEF2EA] p-5 sm:p-6">
                    <div>
                        <h2 className="text-xl font-bold text-[#183B2A]">
                            Assign NGO Staff
                        </h2>

                        <p className="mt-1 text-sm text-[#647568]">
                            Select a staff member for donation #{referenceNumber}.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close modal"
                        className="rounded-lg p-2 text-[#647568] transition hover:bg-[#F1F7ED] hover:text-[#183B2A]"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="border-b border-[#EEF2EA] p-5 sm:px-6">
                    <div className="relative">
                        <Search
                            size={18}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#829184]"
                        />

                        <input
                            type="search"
                            value={searchQuery}
                            onChange={(event) => setSearchQuery(event.target.value)}
                            placeholder="Search staff by name, username or email..."
                            aria-label="Search staff members"
                            className="h-11 w-full rounded-xl border border-[#DDE7D9] bg-[#FFFCF6] pl-10 pr-4 text-sm text-[#183B2A] outline-none transition placeholder:text-[#91A092] focus:border-[#35A45C] focus:ring-4 focus:ring-[#35A45C]/10"
                        />
                    </div>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
                    {loading ? (
                        <NGOStaffAssignmentUsersListModalSkeleton />
                    ) : error ? (
                        <div className="py-12 text-center">
                            <p className="text-sm text-red-600">{error}</p>
                        </div>
                    ) : filteredUsers.length === 0 ? (
                        <div className="py-12 text-center">
                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E5F2E1] text-[#166534]">
                                <UserRound size={25} />
                            </div>

                            <h3 className="mt-4 font-bold text-[#183B2A]">
                                {users.length === 0
                                    ? "No NGO staff members found"
                                    : "No matching staff members"}
                            </h3>

                            <p className="mt-2 text-sm text-[#647568]">
                                {users.length === 0
                                    ? "There are currently no active NGO staff accounts available."
                                    : "Try searching with a different name or username."}
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {filteredUsers.map((user) => {
                                const fullName =
                                    `${user.first_name} ${user.last_name}`.trim() ||
                                    user.username;

                                const isAssigned = assignedUserId === user.id;
                                const isAssigning = assigningUserId === user.id;

                                return (
                                    <div
                                        key={user.id}
                                        className="flex flex-col gap-4 rounded-xl border border-[#E5EDE3] p-4 transition hover:border-[#C9DFC4] sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E5F2E1] text-[#166534]">
                                                {user.profile_picture ? (
                                                    <img
                                                        src={user.profile_picture}
                                                        alt={fullName}
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    <UserRound size={21} />
                                                )}
                                            </div>

                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-bold text-[#183B2A]">
                                                    {fullName}
                                                </p>

                                                <p className="truncate text-xs text-[#647568]">
                                                    @{user.username}
                                                </p>

                                                <p className="truncate text-xs text-[#89978B]">
                                                    {user.email}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                                            <span
                                                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${user.is_active
                                                    ? "bg-[#E5F2E1] text-[#166534]"
                                                    : "bg-[#FEECEC] text-[#B42318]"
                                                    }`}
                                            >
                                                {user.is_active
                                                    ? "Active"
                                                    : "Inactive"}
                                            </span>

                                            <button
                                                type="button"
                                                onClick={() => handleAssignStaff(user)}
                                                disabled={
                                                    assigningUserId !== null ||
                                                    assignedUserId !== null ||
                                                    !user.is_active
                                                }
                                                className={`inline-flex min-w-[100px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition ${isAssigned
                                                    ? "cursor-not-allowed bg-[#29904C]"
                                                    : "bg-[#166534] hover:bg-[#124D29] disabled:cursor-not-allowed disabled:opacity-50"
                                                    }`}
                                            >
                                                {isAssigning ? (
                                                    <>
                                                        <LoaderCircle
                                                            size={15}
                                                            className="animate-spin"
                                                        />
                                                        Assigning
                                                    </>
                                                ) : isAssigned ? (
                                                    <>
                                                        <CheckCircle2 size={15} />
                                                        Assigned
                                                    </>
                                                ) : (
                                                    "Assign"
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {actionMessage && (
                        <div className="mt-4 rounded-xl border border-[#C9DFC4] bg-[#F1F7ED] p-3 text-sm text-[#166534]">
                            {actionMessage}
                        </div>
                    )}

                    {actionError && (
                        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                            {actionError}
                        </div>
                    )}
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-[#EEF2EA] bg-[#FAFCF8] px-5 py-4 sm:px-6">
                    <p className="text-xs text-[#829184]">
                        {filteredUsers.length} staff member(s) found
                    </p>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl border border-[#DDE7D9] bg-white px-5 py-2.5 text-sm font-semibold text-[#526B56] transition hover:bg-[#F1F7ED]"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}