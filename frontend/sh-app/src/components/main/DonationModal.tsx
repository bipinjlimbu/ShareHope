"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
    X,
    Heart,
    Package,
    Wallet,
    LoaderCircle,
    ArrowRight,
} from "lucide-react";

import { donate } from "@/services/donationService";
import { useToast } from "@/components/toast/ToastProvider";
import type {
    DonationCreateErrors,
    DonationPayment,
    DonationType,
} from "@/types/donation";

type CampaignDonationType = DonationType | "BOTH";

type DonationModalProps = {
    campaignId: number;
    campaignTitle: string;
    campaignDonationType: CampaignDonationType;
    currency: string;
    onClose: () => void;
};

export default function DonationModal({
    campaignId,
    campaignTitle,
    campaignDonationType,
    currency,
    onClose,
}: DonationModalProps) {
    const { showToast } = useToast();

    const [donationType, setDonationType] = useState<DonationType>(
        campaignDonationType === "ITEM" ? "ITEM" : "FUND"
    );

    const [isAnonymous, setIsAnonymous] = useState(false);
    const [notes, setNotes] = useState("");

    const [amount, setAmount] = useState("");
    const [itemName, setItemName] = useState("");
    const [quantity, setQuantity] = useState("");
    const [unit, setUnit] = useState("piece");
    const [condition, setCondition] = useState<"NEW" | "USED">("NEW");
    const [description, setDescription] = useState("");

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [apiError, setApiError] = useState("");

    const [payment, setPayment] = useState<DonationPayment | null>(null);
    const paymentFormRef = useRef<HTMLFormElement>(null);

    useEffect(() => {
        if (payment) {
            paymentFormRef.current?.submit();
        }
    }, [payment]);

    function getErrorMessage(error: unknown): string {
        const donationError = error as DonationCreateErrors;

        if (donationError?.errors) {
            return Object.entries(donationError.errors)
                .map(([field, message]) => {
                    const fieldMessage = Array.isArray(message)
                        ? message.join(", ")
                        : message;

                    return fieldMessage ? `${field}: ${fieldMessage}` : "";
                })
                .filter(Boolean)
                .join(" ");
        }

        if (donationError?.message) {
            return donationError.message;
        }

        if (error instanceof Error && error.message) {
            return error.message;
        }

        return "Unable to submit your donation. Please try again.";
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setApiError("");
        setIsSubmitting(true);

        try {
            if (donationType === "FUND") {
                const response = await donate({
                    campaign: campaignId,
                    donation_type: "FUND",
                    is_anonymous: isAnonymous,
                    notes,
                    amount: Number(amount),
                    currency,
                });

                if (!response.payment) {
                    throw new Error(
                        "Payment details were not returned. Please try again."
                    );
                }

                setPayment(response.payment);
                return;
            }

            const response = await donate({
                campaign: campaignId,
                donation_type: "ITEM",
                is_anonymous: isAnonymous,
                notes,
                item_name: itemName,
                quantity: Number(quantity),
                unit,
                condition,
                description,
            });

            showToast(
                response.message || "Your item donation has been submitted.",
                "success"
            );

            onClose();
        } catch (error: unknown) {
            const message = getErrorMessage(error);
            setApiError(message);
            showToast(message, "error");
        } finally {
            setIsSubmitting(false);
        }
    }

    const showFundOption =
        campaignDonationType === "FUND" ||
        campaignDonationType === "BOTH";

    const showItemOption =
        campaignDonationType === "ITEM" ||
        campaignDonationType === "BOTH";

    return (
        <>
            <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6 backdrop-blur-sm"
                onClick={onClose}
            >
                <div
                    className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
                    onClick={(event) => event.stopPropagation()}
                >
                    <div className="sticky top-0 z-10 flex items-start justify-between border-b border-[#E5EBDD] bg-white px-6 py-5 sm:px-8">
                        <div>
                            <div className="flex items-center gap-2 text-[#166534]">
                                <Heart size={19} />
                                <span className="text-sm font-bold">
                                    Support this campaign
                                </span>
                            </div>

                            <h2 className="mt-2 text-xl font-extrabold text-[#183B2A] sm:text-2xl">
                                Make a donation
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                {campaignTitle}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isSubmitting}
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FFFCF6] text-gray-500 transition hover:bg-[#E5F2E1] hover:text-[#166534] disabled:cursor-not-allowed disabled:opacity-50"
                            aria-label="Close donation form"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <form
                        onSubmit={handleSubmit}
                        noValidate
                        className="space-y-6 px-6 py-6 sm:px-8"
                    >
                        {campaignDonationType === "BOTH" && (
                            <div>
                                <p className="mb-3 text-sm font-bold text-[#183B2A]">
                                    Choose donation type
                                </p>

                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setDonationType("FUND");
                                            setApiError("");
                                        }}
                                        className={`flex items-center justify-center gap-2 rounded-2xl border px-4 py-4 text-sm font-bold transition ${donationType === "FUND"
                                            ? "border-[#166534] bg-[#EDF6E9] text-[#166534]"
                                            : "border-[#E5EBDD] bg-white text-gray-600 hover:border-[#166534]"
                                            }`}
                                    >
                                        <Wallet size={19} />
                                        Fund donation
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setDonationType("ITEM");
                                            setApiError("");
                                        }}
                                        className={`flex items-center justify-center gap-2 rounded-2xl border px-4 py-4 text-sm font-bold transition ${donationType === "ITEM"
                                            ? "border-[#166534] bg-[#EDF6E9] text-[#166534]"
                                            : "border-[#E5EBDD] bg-white text-gray-600 hover:border-[#166534]"
                                            }`}
                                    >
                                        <Package size={19} />
                                        Item donation
                                    </button>
                                </div>
                            </div>
                        )}

                        {donationType === "FUND" && showFundOption && (
                            <div>
                                <label
                                    htmlFor="donationAmount"
                                    className="mb-2 block text-sm font-bold text-[#183B2A]"
                                >
                                    Donation amount ({currency})
                                </label>

                                <input
                                    id="donationAmount"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={amount}
                                    onChange={(event) =>
                                        setAmount(event.target.value)
                                    }
                                    placeholder="Enter donation amount"
                                    className="w-full rounded-xl border border-[#DCE8D8] bg-[#FFFCF6] px-4 py-3 text-sm text-[#183B2A] outline-none transition placeholder:text-gray-400 focus:border-[#166534] focus:ring-2 focus:ring-[#166534]/10"
                                />

                                <p className="mt-2 text-xs text-gray-500">
                                    You will be redirected to eSewa to complete
                                    your payment.
                                </p>
                            </div>
                        )}

                        {donationType === "ITEM" && showItemOption && (
                            <div className="space-y-5">
                                <div>
                                    <label
                                        htmlFor="itemName"
                                        className="mb-2 block text-sm font-bold text-[#183B2A]"
                                    >
                                        Item name
                                    </label>

                                    <input
                                        id="itemName"
                                        type="text"
                                        value={itemName}
                                        onChange={(event) =>
                                            setItemName(event.target.value)
                                        }
                                        placeholder="e.g. Rice, clothes, books"
                                        className="w-full rounded-xl border border-[#DCE8D8] bg-[#FFFCF6] px-4 py-3 text-sm text-[#183B2A] outline-none transition placeholder:text-gray-400 focus:border-[#166534] focus:ring-2 focus:ring-[#166534]/10"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label
                                            htmlFor="itemQuantity"
                                            className="mb-2 block text-sm font-bold text-[#183B2A]"
                                        >
                                            Quantity
                                        </label>

                                        <input
                                            id="itemQuantity"
                                            type="number"
                                            min="1"
                                            step="1"
                                            value={quantity}
                                            onChange={(event) =>
                                                setQuantity(event.target.value)
                                            }
                                            placeholder="Enter quantity"
                                            className="w-full rounded-xl border border-[#DCE8D8] bg-[#FFFCF6] px-4 py-3 text-sm text-[#183B2A] outline-none transition placeholder:text-gray-400 focus:border-[#166534] focus:ring-2 focus:ring-[#166534]/10"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="itemUnit"
                                            className="mb-2 block text-sm font-bold text-[#183B2A]"
                                        >
                                            Unit
                                        </label>

                                        <input
                                            id="itemUnit"
                                            type="text"
                                            value={unit}
                                            onChange={(event) =>
                                                setUnit(event.target.value)
                                            }
                                            placeholder="piece, kg, box..."
                                            className="w-full rounded-xl border border-[#DCE8D8] bg-[#FFFCF6] px-4 py-3 text-sm text-[#183B2A] outline-none transition placeholder:text-gray-400 focus:border-[#166534] focus:ring-2 focus:ring-[#166534]/10"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label
                                        htmlFor="itemCondition"
                                        className="mb-2 block text-sm font-bold text-[#183B2A]"
                                    >
                                        Item condition
                                    </label>

                                    <select
                                        id="itemCondition"
                                        value={condition}
                                        onChange={(event) =>
                                            setCondition(
                                                event.target.value as
                                                | "NEW"
                                                | "USED"
                                            )
                                        }
                                        className="w-full rounded-xl border border-[#DCE8D8] bg-[#FFFCF6] px-4 py-3 text-sm text-[#183B2A] outline-none transition focus:border-[#166534] focus:ring-2 focus:ring-[#166534]/10"
                                    >
                                        <option value="NEW">New</option>
                                        <option value="USED">Used</option>
                                    </select>
                                </div>

                                <div>
                                    <label
                                        htmlFor="itemDescription"
                                        className="mb-2 block text-sm font-bold text-[#183B2A]"
                                    >
                                        Item description
                                    </label>

                                    <textarea
                                        id="itemDescription"
                                        rows={3}
                                        value={description}
                                        onChange={(event) =>
                                            setDescription(event.target.value)
                                        }
                                        placeholder="Provide additional details about the item..."
                                        className="w-full resize-none rounded-xl border border-[#DCE8D8] bg-[#FFFCF6] px-4 py-3 text-sm text-[#183B2A] outline-none transition placeholder:text-gray-400 focus:border-[#166534] focus:ring-2 focus:ring-[#166534]/10"
                                    />
                                </div>
                            </div>
                        )}

                        <div>
                            <label
                                htmlFor="donationNotes"
                                className="mb-2 block text-sm font-bold text-[#183B2A]"
                            >
                                Additional notes
                            </label>

                            <textarea
                                id="donationNotes"
                                rows={3}
                                value={notes}
                                onChange={(event) =>
                                    setNotes(event.target.value)
                                }
                                placeholder="Write a message or additional information (optional)..."
                                className="w-full resize-none rounded-xl border border-[#DCE8D8] bg-[#FFFCF6] px-4 py-3 text-sm text-[#183B2A] outline-none transition placeholder:text-gray-400 focus:border-[#166534] focus:ring-2 focus:ring-[#166534]/10"
                            />
                        </div>

                        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#E5EBDD] bg-[#FFFCF6] p-4">
                            <input
                                type="checkbox"
                                checked={isAnonymous}
                                onChange={(event) =>
                                    setIsAnonymous(event.target.checked)
                                }
                                className="mt-0.5 h-4 w-4 accent-[#166534]"
                            />

                            <span>
                                <span className="block text-sm font-bold text-[#183B2A]">
                                    Make this donation anonymous
                                </span>
                                <span className="mt-1 block text-xs leading-5 text-gray-500">
                                    Your name will not be publicly displayed
                                    with this donation.
                                </span>
                            </span>
                        </label>

                        {apiError && (
                            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700">
                                {apiError}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#166534] px-6 py-4 font-bold text-white shadow-sm transition hover:bg-[#14532D] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isSubmitting ? (
                                <>
                                    <LoaderCircle
                                        size={19}
                                        className="animate-spin"
                                    />
                                    Processing...
                                </>
                            ) : (
                                <>
                                    {donationType === "FUND"
                                        ? "Continue to payment"
                                        : "Submit item donation"}
                                    <ArrowRight size={18} />
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </div>

            {payment && (
                <form
                    ref={paymentFormRef}
                    action={payment.esewa_url}
                    method="POST"
                    className="hidden"
                >
                    <input
                        type="hidden"
                        name="amount"
                        value={payment.amount}
                    />
                    <input
                        type="hidden"
                        name="tax_amount"
                        value={payment.tax_amount}
                    />
                    <input
                        type="hidden"
                        name="total_amount"
                        value={payment.total_amount}
                    />
                    <input
                        type="hidden"
                        name="transaction_uuid"
                        value={payment.transaction_uuid}
                    />
                    <input
                        type="hidden"
                        name="product_code"
                        value={payment.product_code}
                    />
                    <input
                        type="hidden"
                        name="product_service_charge"
                        value={payment.product_service_charge}
                    />
                    <input
                        type="hidden"
                        name="product_delivery_charge"
                        value={payment.product_delivery_charge}
                    />
                    <input
                        type="hidden"
                        name="success_url"
                        value={payment.success_url}
                    />
                    <input
                        type="hidden"
                        name="failure_url"
                        value={payment.failure_url}
                    />
                    <input
                        type="hidden"
                        name="signed_field_names"
                        value={payment.signed_field_names}
                    />
                    <input
                        type="hidden"
                        name="signature"
                        value={payment.signature}
                    />
                </form>
            )}
        </>
    );
}