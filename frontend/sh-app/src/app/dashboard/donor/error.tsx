"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function DonorDashboardError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error("Donor dashboard error:", error);
    }, [error]);

    return (
        <main className="flex min-h-[70vh] w-full items-center justify-center bg-[#FFFCF6] px-4 py-10">
            <div className="w-full max-w-lg rounded-2xl border border-[#E5EDE3] bg-white p-7 text-center shadow-sm sm:p-9">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FCECEC] text-[#C2413A]">
                    <AlertTriangle size={30} />
                </div>

                <h1 className="mt-5 text-xl font-bold tracking-tight text-[#183B2A] sm:text-2xl">
                    Unable to load donor dashboard
                </h1>

                <p className="mt-3 text-sm leading-6 text-[#647568]">
                    Something went wrong while loading your donor dashboard.
                    Please try again. If the problem continues, try again
                    later.
                </p>

                <button
                    type="button"
                    onClick={reset}
                    className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-[#166534] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#14532D]"
                >
                    <RefreshCw size={17} />
                    Try Again
                </button>
            </div>
        </main>
    );
}
