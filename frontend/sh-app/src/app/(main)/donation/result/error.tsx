"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function DonationResultError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error("Donation result page error:", error);
    }, [error]);

    return (
        <main className="min-h-[80vh] flex items-center justify-center bg-[#FFFCF6] px-4 py-12">
            <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-100 text-4xl text-red-600">
                    !
                </div>

                <h1 className="mb-3 text-2xl font-bold text-[#183B2A]">
                    Something Went Wrong
                </h1>

                <p className="mb-6 text-sm leading-6 text-gray-600">
                    We couldn't display your payment result. Your payment status may still be available in your donation records.
                </p>

                <div className="flex flex-col gap-3">
                    <button
                        onClick={() => reset()}
                        className="rounded-lg bg-[#166534] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#14532D]"
                    >
                        Try Again
                    </button>

                    <Link
                        href="/campaigns"
                        className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                    >
                        Explore Campaigns
                    </Link>
                </div>
            </div>
        </main>
    );
}
