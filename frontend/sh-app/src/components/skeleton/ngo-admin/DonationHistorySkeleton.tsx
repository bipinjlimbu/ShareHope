export default function DonationHistorySkeleton() {
    return (
        <main className="min-h-screen w-full animate-pulse bg-[#FFFCF6] px-1.5 py-3 sm:px-2.5 sm:py-4 lg:px-3 xl:px-4 2xl:px-5">
            <div className="mx-auto w-full max-w-[1600px] space-y-6">
                <div className="flex flex-col gap-5 rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm sm:p-7 lg:flex-row lg:items-center lg:justify-between lg:p-8">
                    <div className="min-w-0 flex-1">
                        <div className="h-9 w-64 rounded-lg bg-[#E5EDE3] sm:h-10" />
                        <div className="mt-3 h-4 w-80 max-w-full rounded bg-[#EEF2EB]" />
                    </div>

                    <div className="flex items-center gap-3 rounded-xl border border-[#D8E8D4] bg-[#F5F9F2] px-5 py-3.5">
                        <div className="h-10 w-10 shrink-0 rounded-xl bg-[#E5F2E1]" />
                        <div>
                            <div className="h-6 w-12 rounded bg-[#DDE9D8]" />
                            <div className="mt-2 h-3 w-24 rounded bg-[#EEF2EB]" />
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[1, 2, 3, 4].map((item) => (
                        <div
                            key={item}
                            className="rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm"
                        >
                            <div className="flex items-center justify-between">
                                <div className="h-4 w-36 rounded bg-[#EEF2EB]" />
                                <div className="h-10 w-10 rounded-xl bg-[#E5F2E1]" />
                            </div>
                            <div className="mt-4 h-9 w-16 rounded bg-[#E5EDE3]" />
                        </div>
                    ))}
                </div>

                <div className="rounded-2xl border border-[#E5EDE3] bg-white p-4 shadow-sm sm:p-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <div className="h-5 w-56 rounded bg-[#E5EDE3]" />
                            <div className="mt-2 h-3 w-80 max-w-full rounded bg-[#EEF2EB]" />
                        </div>
                        <div className="h-10 w-full rounded-xl bg-[#EEF2EB] sm:max-w-xs" />
                    </div>

                    <div className="mt-5 overflow-hidden rounded-xl border border-[#E5EDE3]">
                        <div className="overflow-x-auto">
                            <div className="min-w-[1050px]">
                                <div className="grid grid-cols-8 gap-4 border-b border-[#DDE7D9] bg-[#F4F8F0] px-4 py-5">
                                    {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
                                        <div key={item} className="h-3 rounded bg-[#DDE9D8]" />
                                    ))}
                                </div>

                                {[1, 2, 3, 4, 5].map((item) => (
                                    <div
                                        key={item}
                                        className="grid grid-cols-8 items-center gap-4 border-b border-[#E8EDE4] px-4 py-5 last:border-b-0"
                                    >
                                        <div className="h-4 w-28 rounded bg-[#E5EDE3]" />
                                        <div className="h-4 w-24 rounded bg-[#EEF2EB]" />
                                        <div className="h-4 w-32 rounded bg-[#E5EDE3]" />
                                        <div className="h-7 w-16 rounded-lg bg-[#E5F2E1]" />
                                        <div className="space-y-2">
                                            <div className="h-3 w-24 rounded bg-[#E5EDE3]" />
                                            <div className="h-3 w-20 rounded bg-[#EEF2EB]" />
                                        </div>
                                        <div className="h-7 w-20 rounded-full bg-[#E5F2E1]" />
                                        <div className="h-4 w-24 rounded bg-[#EEF2EB]" />
                                        <div className="h-9 w-28 rounded-xl bg-[#E5F2E1]" />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div className="h-3 w-56 rounded bg-[#EEF2EB]" />
                        <div className="h-3 w-48 rounded bg-[#EEF2EB]" />
                    </div>
                </div>
            </div>
        </main>
    );
}