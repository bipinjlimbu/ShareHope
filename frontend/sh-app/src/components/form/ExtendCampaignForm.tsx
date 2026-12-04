"use client";

import { FormEvent, useMemo, useState } from "react";
import {
    CalendarDays,
    CalendarPlus,
    CheckCircle2,
    Clock3,
    Loader2,
    X,
} from "lucide-react";

import { extendCampaignEndDate } from "@/services/campaignService";
import type {
    Campaign,
    CampaignExtendEndDateFormErrors,
} from "@/types/campaign";
import { useToast } from "@/components/toast/ToastProvider";

interface ExtendCampaignFormProps {
    campaign: Campaign;
    onClose: () => void;
    onSuccess: () => void;
}

function getErrorMessage(error: unknown): string {
    if (error instanceof Error) {
        return error.message;
    }

    if (typeof error === "string") {
        return error;
    }

    if (error && typeof error === "object") {
        const errorObject = error as Record<string, unknown>;

        if (typeof errorObject.message === "string") {
            return errorObject.message;
        }

        if (typeof errorObject.detail === "string") {
            return errorObject.detail;
        }

        if (typeof errorObject.general === "string") {
            return errorObject.general;
        }

        if (typeof errorObject.error === "string") {
            return errorObject.error;
        }

        if (typeof errorObject.non_field_errors === "string") {
            return errorObject.non_field_errors;
        }

        if (Array.isArray(errorObject.non_field_errors)) {
            return errorObject.non_field_errors.join(" ");
        }
    }

    return "Unable to extend the campaign end date. Please try again.";
}

function getFieldError(error: unknown): CampaignExtendEndDateFormErrors {
    if (!error || typeof error !== "object") {
        return {};
    }

    const errorObject = error as Record<string, unknown>;

    const getValue = (value: unknown): string | undefined => {
        if (typeof value === "string") {
            return value;
        }

        if (Array.isArray(value)) {
            return value
                .filter((item): item is string => typeof item === "string")
                .join(" ");
        }

        return undefined;
    };

    return {
        new_end_date: getValue(errorObject.new_end_date),
        non_field_errors: getValue(errorObject.non_field_errors),
        general:
            getValue(errorObject.general) ||
            getValue(errorObject.detail) ||
            getValue(errorObject.error),
    };
}

function formatDate(value: string): string {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return new Intl.DateTimeFormat("en-NP", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Kathmandu",
    }).format(date);
}

function getNextDate(value: string): string {
    const datePart = value.slice(0, 10);
    const [year, month, day] = datePart.split("-").map(Number);

    if (!year || !month || !day) {
        return "";
    }

    const date = new Date(Date.UTC(year, month - 1, day + 1));

    return [
        date.getUTCFullYear(),
        String(date.getUTCMonth() + 1).padStart(2, "0"),
        String(date.getUTCDate()).padStart(2, "0"),
    ].join("-");
}

export default function ExtendCampaignForm({
    campaign,
    onClose,
    onSuccess,
}: ExtendCampaignFormProps) {
    const { showToast } = useToast();

    const [newEndDate, setNewEndDate] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] =
        useState<CampaignExtendEndDateFormErrors>({});

    const minimumDate = useMemo(
        () => getNextDate(campaign.end_date),
        [campaign.end_date]
    );

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (isSubmitting) {
            return;
        }

        setErrors({});
        setIsSubmitting(true);

        try {
            const response = await extendCampaignEndDate(campaign.id, {
                new_end_date: newEndDate,
            });

            showToast(
                response.message || "Campaign end date extended successfully.",
                "success"
            );

            onSuccess();
        } catch (error: unknown) {
            console.error("Failed to extend campaign end date:", error);

            const fieldErrors = getFieldError(error);
            const generalError = getErrorMessage(error);

            setErrors({
                ...fieldErrors,
                general:
                    fieldErrors.general ||
                    fieldErrors.non_field_errors ||
                    (!fieldErrors.new_end_date ? generalError : undefined),
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#183B2A]/50 p-3 backdrop-blur-sm sm:p-5"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !isSubmitting) {
                    onClose();
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="extend-campaign-title"
                className="my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-[#E5EDE3] bg-white shadow-2xl"
            >
                <div className="flex items-start justify-between gap-4 border-b border-[#E8EFE5] bg-[#F7FAF5] p-5 sm:p-6">
                    <div className="flex min-w-0 items-start gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E5F2E1] text-[#166534]">
                            <CalendarPlus size={23} />
                        </div>

                        <div className="min-w-0">
                            <h2
                                id="extend-campaign-title"
                                className="text-xl font-bold text-[#183B2A] sm:text-2xl"
                            >
                                Extend Campaign
                            </h2>

                            <p className="mt-1 text-sm leading-5 text-[#647568]">
                                Extend the fundraising period for your completed
                                campaign.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                        aria-label="Close form"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#647568] transition hover:bg-[#E5F2E1] hover:text-[#166534] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} noValidate>
                    <div className="space-y-5 p-5 sm:p-6">
                        <div className="rounded-xl border border-[#DDE8D7] bg-[#F8FBF6] p-4">
                            <p className="text-xs font-semibold uppercase tracking-wide text-[#829184]">
                                Campaign
                            </p>

                            <h3 className="mt-1 break-words text-base font-bold text-[#183B2A]">
                                {campaign.title}
                            </h3>

                            <p className="mt-1 text-xs text-[#829184]">
                                Campaign #{campaign.id}
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="rounded-xl border border-[#E5EDE3] bg-white p-4">
                                <div className="flex items-center gap-2 text-xs font-semibold text-[#829184]">
                                    <CalendarDays size={15} />
                                    Current end date
                                </div>

                                <p className="mt-2 text-sm font-bold text-[#35543B]">
                                    {formatDate(campaign.end_date)}
                                </p>
                            </div>

                            <div className="rounded-xl border border-[#E5EDE3] bg-white p-4">
                                <div className="flex items-center gap-2 text-xs font-semibold text-[#829184]">
                                    <Clock3 size={15} />
                                    Campaign status
                                </div>

                                <p className="mt-2 flex items-center gap-2 text-sm font-bold text-violet-700">
                                    <CheckCircle2 size={16} />
                                    Completed
                                </p>
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="new_end_date"
                                className="mb-2 block text-sm font-semibold text-[#35543B]"
                            >
                                New End Date
                                <span className="ml-1 text-red-500">*</span>
                            </label>

                            <input
                                id="new_end_date"
                                name="new_end_date"
                                type="date"
                                value={newEndDate}
                                min={minimumDate}
                                onChange={(event) => {
                                    setNewEndDate(event.target.value);
                                    setErrors({});
                                }}
                                disabled={isSubmitting}
                                className={`h-12 w-full rounded-xl border bg-[#FFFCF6] px-4 text-sm text-[#183B2A] outline-none transition focus:border-[#35A45C] focus:ring-4 focus:ring-[#35A45C]/10 disabled:cursor-not-allowed disabled:opacity-60 ${errors.new_end_date
                                    ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                                    : "border-[#DDE7D9]"
                                    }`}
                            />

                            {errors.new_end_date && (
                                <p className="mt-2 text-xs leading-5 text-red-600">
                                    {errors.new_end_date}
                                </p>
                            )}

                            <p className="mt-2 text-xs leading-5 text-[#829184]">
                                Select a date later than the current campaign
                                end date ({formatDate(campaign.end_date)}).
                            </p>
                        </div>

                        {errors.non_field_errors && (
                            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700">
                                {errors.non_field_errors}
                            </div>
                        )}

                        {errors.general && (
                            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700">
                                {errors.general}
                            </div>
                        )}

                        <div className="flex items-start gap-3 rounded-xl border border-[#DDE8D7] bg-[#F4F8F0] p-4">
                            <Clock3
                                size={18}
                                className="mt-0.5 shrink-0 text-[#27824B]"
                            />

                            <p className="text-xs leading-5 text-[#526B56]">
                                Extending the end date will update the campaign
                                record and notify the NGO through the configured
                                notification and email services.
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-col-reverse gap-3 border-t border-[#E8EFE5] bg-[#FAFCF8] p-5 sm:flex-row sm:justify-end sm:p-6">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isSubmitting}
                            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#DDE7D9] bg-white px-5 py-2.5 text-sm font-semibold text-[#526B56] transition hover:bg-[#F1F7ED] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#166534] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#14532D] focus:outline-none focus:ring-4 focus:ring-[#35A45C]/20 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 size={17} className="animate-spin" />
                                    Extending...
                                </>
                            ) : (
                                <>
                                    <CalendarPlus size={17} />
                                    Extend Campaign
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}