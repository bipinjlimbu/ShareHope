"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function TasksError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error("Assigned Tasks Error:", error);
    }, [error]);

    return (
        <main className="flex min-h-[70vh] w-full items-center justify-center bg-[#FFFCF6] px-4 py-10">
            <div className="w-full max-w-md rounded-2xl border border-[#E5EDE3] bg-white p-6 text-center shadow-sm sm:p-8">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                    <AlertTriangle size={27} />
                </div>

                <h2 className="mt-5 text-xl font-bold text-[#183B2A]">
                    Unable to Load Assigned Tasks
                </h2>

                <p className="mt-2 text-sm leading-6 text-[#647568]">
                    Something went wrong while loading this page. Please try again.
                </p>

                {error.digest && (
                    <p className="mt-3 text-xs text-[#829184]">
                        Error ID: {error.digest}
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