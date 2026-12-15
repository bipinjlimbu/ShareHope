export default function ItemDeliveryTrackingPageSkeleton() {
    return (
        <main className="min-h-screen w-full bg-[#FFFCF6] px-1.5 py-3 sm:px-2.5 sm:py-4 lg:px-3 xl:px-4 2xl:px-5">
            <div className="mx-auto w-full max-w-[1600px]">
                <div className="mb-8 flex flex-col justify-between gap-5 rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-7 lg:p-8">
                    <div className="min-w-0 flex-1">
                        <div className="h-9 w-64 animate-pulse rounded-lg bg-[#E5EDE3] sm:h-10 sm:w-80" />
                        <div className="mt-4 h-4 w-full max-w-2xl animate-pulse rounded bg-[#EEF2EA]" />
                        <div className="mt-2 h-4 w-3/4 max-w-xl animate-pulse rounded bg-[#EEF2EA]" />
                    </div>

                    <div className="flex items-center gap-3 rounded-xl border border-[#D8E8D4] bg-[#F5F9F2] px-5 py-3.5">
                        <div className="h-10 w-10 animate-pulse rounded-xl bg-[#D8EBD3]" />
                        <div>
                            <div className="h-6 w-12 animate-pulse rounded bg-[#D8EBD3]" />
                            <div className="mt-2 h-3 w-24 animate-pulse rounded bg-[#E5EDE3]" />
                        </div>
                    </div>
                </div>

                <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-3">
                    {Array.from({ length: 3 }).map((_, index) => (
                        <div
                            key={index}
                            className="rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm sm:p-6"
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex-1">
                                    <div className="h-4 w-36 animate-pulse rounded bg-[#EEF2EA]" />
                                    <div className="mt-4 h-10 w-20 animate-pulse rounded-lg bg-[#E5EDE3]" />
                                </div>

                                <div className="h-12 w-12 animate-pulse rounded-2xl bg-[#E5F2E1]" />
                            </div>

                            <div className="mt-5 h-3 w-3/4 animate-pulse rounded bg-[#EEF2EA]" />
                        </div>
                    ))}
                </section>

                <section className="mb-7 rounded-2xl border border-[#E5EDE3] bg-white p-4 shadow-sm sm:p-5">
                    <div className="flex flex-col gap-3 xl:flex-row">
                        <div className="h-12 flex-1 animate-pulse rounded-xl bg-[#EEF2EA]" />

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:w-auto">
                            <div className="h-12 w-full animate-pulse rounded-xl bg-[#EEF2EA] sm:w-44" />
                        </div>
                    </div>
                </section>

                <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                    <div>
                        <div className="h-6 w-64 animate-pulse rounded bg-[#E5EDE3]" />
                        <div className="mt-2 h-4 w-40 animate-pulse rounded bg-[#EEF2EA]" />
                    </div>
                </div>

                <section className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-2 lg:gap-6 2xl:gap-7">
                    {Array.from({ length: 4 }).map((_, index) => (
                        <article
                            key={index}
                            className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#E5EDE3] bg-white shadow-sm"
                        >
                            <div className="flex items-start justify-between gap-3 border-b border-[#EEF2EA] px-5 py-4 sm:px-6">
                                <div className="flex min-w-0 items-center gap-3">
                                    <div className="h-11 w-11 shrink-0 animate-pulse rounded-xl bg-[#E5F2E1]" />

                                    <div className="min-w-0 flex-1">
                                        <div className="h-4 w-36 animate-pulse rounded bg-[#E5EDE3]" />
                                        <div className="mt-2 h-3 w-32 animate-pulse rounded bg-[#EEF2EA]" />
                                    </div>
                                </div>

                                <div className="h-7 w-24 animate-pulse rounded-full bg-[#FFF4DE]" />
                            </div>

                            <div className="flex flex-1 flex-col p-5 sm:px-6 sm:py-5">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <div className="h-3 w-16 animate-pulse rounded bg-[#EEF2EA]" />
                                        <div className="mt-2 h-4 w-24 animate-pulse rounded bg-[#E5EDE3]" />
                                    </div>

                                    <div>
                                        <div className="h-3 w-16 animate-pulse rounded bg-[#EEF2EA]" />
                                        <div className="mt-2 h-6 w-16 animate-pulse rounded-md bg-[#E5F2E1]" />
                                    </div>
                                </div>

                                <div className="mt-4 rounded-xl bg-[#F8FAF5] p-3.5">
                                    <div className="h-3 w-16 animate-pulse rounded bg-[#E5EDE3]" />
                                    <div className="mt-2 h-4 w-3/4 animate-pulse rounded bg-[#E5EDE3]" />
                                </div>

                                <div className="mt-4 flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-2">
                                        <div className="h-8 w-8 animate-pulse rounded-full bg-[#E5F2E1]" />
                                        <div>
                                            <div className="h-3 w-16 animate-pulse rounded bg-[#EEF2EA]" />
                                            <div className="mt-2 h-3 w-24 animate-pulse rounded bg-[#E5EDE3]" />
                                        </div>
                                    </div>

                                    <div className="h-3 w-24 animate-pulse rounded bg-[#EEF2EA]" />
                                </div>

                                <div className="mt-auto grid grid-cols-2 gap-3 border-t border-[#EEF2EA] pt-4">
                                    <div className="h-11 animate-pulse rounded-xl bg-[#D8EBD3]" />
                                    <div className="h-11 animate-pulse rounded-xl border border-[#DCEBDD] bg-[#F8FAF5]" />
                                </div>
                            </div>
                        </article>
                    ))}
                </section>

                <div className="mx-auto mt-8 h-3 w-80 max-w-full animate-pulse rounded bg-[#EEF2EA]" />
            </div>
        </main>
    );
}