"use client";

export default function DonationDetailsModalSkeleton() {
    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#102719]/55 p-3 backdrop-blur-sm sm:p-6">
            <section className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#E1E9DC] bg-[#FFFCF6] shadow-2xl sm:rounded-3xl">
                <header className="flex items-start justify-between gap-4 border-b border-[#E1E9DC] px-5 py-5 sm:px-7">
                    <div className="flex min-w-0 items-start gap-3">
                        <div className="h-12 w-12 shrink-0 animate-pulse rounded-2xl bg-[#E5F2E1]" />

                        <div className="flex-1 space-y-2">
                            <div className="h-3 w-32 animate-pulse rounded bg-[#E5F2E1]" />
                            <div className="h-6 w-52 max-w-full animate-pulse rounded bg-[#E5F2E1]" />
                            <div className="h-3 w-64 max-w-full animate-pulse rounded bg-[#E5F2E1]" />
                        </div>
                    </div>

                    <div className="h-10 w-10 shrink-0 animate-pulse rounded-xl bg-[#E5F2E1]" />
                </header>

                <div className="min-h-0 flex-1 space-y-7 overflow-y-auto px-5 py-6 sm:px-7">
                    <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#DDE8D7] bg-[#F4F8F0] p-5 sm:flex-row sm:items-center">
                        <div className="space-y-3">
                            <div className="h-3 w-28 animate-pulse rounded bg-[#DDE8D7]" />
                            <div className="h-7 w-36 animate-pulse rounded-full bg-[#DDE8D7]" />
                        </div>
                        <div className="h-4 w-44 animate-pulse rounded bg-[#DDE8D7]" />
                    </div>

                    <section className="space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 animate-pulse rounded-xl bg-[#E5F2E1]" />
                            <div className="space-y-2">
                                <div className="h-4 w-40 animate-pulse rounded bg-[#E5F2E1]" />
                                <div className="h-3 w-64 max-w-full animate-pulse rounded bg-[#E5F2E1]" />
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            {Array.from({ length: 6 }).map((_, index) => (
                                <div
                                    key={index}
                                    className="space-y-3 rounded-xl border border-[#E8EDE4] bg-white/70 p-4"
                                >
                                    <div className="h-3 w-28 animate-pulse rounded bg-[#E5F2E1]" />
                                    <div className="h-4 w-40 max-w-full animate-pulse rounded bg-[#E5F2E1]" />
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 animate-pulse rounded-xl bg-[#E5F2E1]" />
                            <div className="space-y-2">
                                <div className="h-4 w-36 animate-pulse rounded bg-[#E5F2E1]" />
                                <div className="h-3 w-60 max-w-full animate-pulse rounded bg-[#E5F2E1]" />
                            </div>
                        </div>

                        <div className="flex items-center gap-4 rounded-xl border border-[#E8EDE4] bg-white/70 p-4">
                            <div className="h-16 w-16 shrink-0 animate-pulse rounded-full bg-[#E5F2E1]" />
                            <div className="flex-1 space-y-3">
                                <div className="h-4 w-40 animate-pulse rounded bg-[#E5F2E1]" />
                                <div className="h-3 w-28 animate-pulse rounded bg-[#E5F2E1]" />
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            {Array.from({ length: 6 }).map((_, index) => (
                                <div
                                    key={index}
                                    className="space-y-3 rounded-xl border border-[#E8EDE4] bg-white/70 p-4"
                                >
                                    <div className="h-3 w-24 animate-pulse rounded bg-[#E5F2E1]" />
                                    <div className="h-4 w-36 max-w-full animate-pulse rounded bg-[#E5F2E1]" />
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 animate-pulse rounded-xl bg-[#E5F2E1]" />
                            <div className="space-y-2">
                                <div className="h-4 w-40 animate-pulse rounded bg-[#E5F2E1]" />
                                <div className="h-3 w-64 max-w-full animate-pulse rounded bg-[#E5F2E1]" />
                            </div>
                        </div>

                        <div className="aspect-video w-full animate-pulse rounded-2xl bg-[#E5F2E1]" />

                        <div className="grid gap-3 sm:grid-cols-2">
                            {Array.from({ length: 8 }).map((_, index) => (
                                <div
                                    key={index}
                                    className="space-y-3 rounded-xl border border-[#E8EDE4] bg-white/70 p-4"
                                >
                                    <div className="h-3 w-28 animate-pulse rounded bg-[#E5F2E1]" />
                                    <div className="h-4 w-40 max-w-full animate-pulse rounded bg-[#E5F2E1]" />
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 animate-pulse rounded-xl bg-[#E5F2E1]" />
                            <div className="space-y-2">
                                <div className="h-4 w-36 animate-pulse rounded bg-[#E5F2E1]" />
                                <div className="h-3 w-60 max-w-full animate-pulse rounded bg-[#E5F2E1]" />
                            </div>
                        </div>

                        <div className="flex items-center gap-4 rounded-xl border border-[#E8EDE4] bg-white/70 p-4">
                            <div className="h-20 w-20 shrink-0 animate-pulse rounded-xl bg-[#E5F2E1]" />
                            <div className="flex-1 space-y-3">
                                <div className="h-4 w-44 animate-pulse rounded bg-[#E5F2E1]" />
                                <div className="h-3 w-36 animate-pulse rounded bg-[#E5F2E1]" />
                                <div className="h-5 w-20 animate-pulse rounded-full bg-[#E5F2E1]" />
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            {Array.from({ length: 8 }).map((_, index) => (
                                <div
                                    key={index}
                                    className="space-y-3 rounded-xl border border-[#E8EDE4] bg-white/70 p-4"
                                >
                                    <div className="h-3 w-28 animate-pulse rounded bg-[#E5F2E1]" />
                                    <div className="h-4 w-40 max-w-full animate-pulse rounded bg-[#E5F2E1]" />
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 animate-pulse rounded-xl bg-[#E5F2E1]" />
                            <div className="space-y-2">
                                <div className="h-4 w-36 animate-pulse rounded bg-[#E5F2E1]" />
                                <div className="h-3 w-60 max-w-full animate-pulse rounded bg-[#E5F2E1]" />
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            {Array.from({ length: 4 }).map((_, index) => (
                                <div
                                    key={index}
                                    className="space-y-3 rounded-xl border border-[#E8EDE4] bg-white/70 p-4"
                                >
                                    <div className="h-3 w-28 animate-pulse rounded bg-[#E5F2E1]" />
                                    <div className="h-4 w-40 max-w-full animate-pulse rounded bg-[#E5F2E1]" />
                                </div>
                            ))}
                        </div>
                    </section>
                </div>

                <footer className="flex justify-end border-t border-[#E1E9DC] bg-[#F7F9F3] px-5 py-4 sm:px-7">
                    <div className="h-10 w-24 animate-pulse rounded-xl bg-[#E5F2E1]" />
                </footer>
            </section>
        </div>
    );
}