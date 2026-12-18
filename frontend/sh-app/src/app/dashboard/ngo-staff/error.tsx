"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error("NGO Staff Dashboard Error:", error);
    }, [error]);

    return (
        <main className="flex min-h-[70vh] w-full items-center justify-center bg-[#FFFCF6] px-4 py-10">
            <div className="w-full max-w-md rounded-2xl border border-[#E5EDE3] bg-white p-7 text-center shadow-sm sm:p-9">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                    <AlertTriangle size={30} />
                </div>

                <h2 className="mt-5 text-xl font-bold text-[#183B2A]">
                    Something went wrong
                </h2>

                <p className="mt-2 text-sm leading-6 text-[#647568]">
                    We couldn't load your staff dashboard. Please try again.
                    If the problem continues, contact your administrator.
                </p>

                {error.digest && (
                    <p className="mt-3 text-xs text-[#829184]">
                        Error Reference: {error.digest}
                    </p>
                )}

                <button
                    type="button"
                    onClick={() => reset()}
                    className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#166534] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#14532D]"
                >
                    <RefreshCw size={16} />
                    Try Again
                </button>
            </div>
        </main>
    );
}