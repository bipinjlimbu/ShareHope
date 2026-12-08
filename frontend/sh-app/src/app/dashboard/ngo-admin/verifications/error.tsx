"use client";

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    return (
        <main className="flex min-h-[60vh] w-full items-center justify-center bg-[#FFFCF6] px-4 py-10">
            <div className="w-full max-w-md rounded-2xl border border-[#E5EDE3] bg-white p-6 text-center shadow-sm sm:p-8">
                <h2 className="text-xl font-bold text-[#183B2A]">
                    Something went wrong
                </h2>

                <p className="mt-2 text-sm leading-relaxed text-[#647568]">
                    We couldn't load the donation verification page. Please try again.
                </p>

                <button
                    onClick={reset}
                    className="mt-6 rounded-xl bg-[#166534] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#14532D]"
                >
                    Try Again
                </button>
            </div>
        </main>
    );
}
