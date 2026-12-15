"use client";

import { useEffect } from "react";
import { RefreshCw } from "lucide-react";

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <main className="flex min-h-screen w-full items-center justify-center bg-[#FFFCF6] px-4 py-10">
            <section className="w-full max-w-lg rounded-2xl border border-[#E5EDE3] bg-white px-6 py-12 text-center shadow-sm">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FCE9E7] text-[#B42318]">
                    <RefreshCw size={27} />
                </div>

                <h2 className="mt-5 text-xl font-bold text-[#183B2A]">
                    Something went wrong
                </h2>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#647568]">
                    We couldn't load the item delivery tracking page.
                    Please try again.
                </p>

                <button
                    type="button"
                    onClick={() => reset()}
                    className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#166534] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#124D29]"
                >
                    <RefreshCw size={16} />
                    Try Again
                </button>
            </section>
        </main>
    );
}