export default function ReceivedDonationsSkeleton() {
    return (
        <main className="min-h-screen w-full animate-pulse bg-[#FFFCF6] px-1.5 py-3 sm:px-2.5 sm:py-4 lg:px-3 xl:px-4 2xl:px-5">
            <div className="mx-auto w-full max-w-[1600px] space-y-6">
                <div className="rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm sm:p-7 lg:p-8">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                        <div className="min-w-0 flex-1">
                            <div className="h-9 w-64 rounded-lg bg-[#E5EDE3] sm:h-10 sm:w-80" />
                            <div className="mt-3 h-4 w-72 max-w-full rounded bg-[#EDF2E9]" />
                        </div>

                        <div className="flex items-center gap-3 rounded-xl border border-[#D8E8D4] bg-[#F5F9F2] px-5 py-3.5">
                            <div className="h-10 w-10 shrink-0 rounded-xl bg-[#DCEBD7]" />

                            <div>
                                <div className="h-6 w-12 rounded bg-[#DCEBD7]" />
                                <div className="mt-2 h-3 w-24 rounded bg-[#E5EDE3]" />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, index) => (
                        <div
                            key={index}
                            className="rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm"
                        >
                            <div className="flex items-center justify-between">
                                <div className="h-4 w-28 rounded bg-[#E5EDE3]" />
                                <div className="h-10 w-10 rounded-xl bg-[#E5F2E1]" />
                            </div>

                            <div className="mt-4 h-10 w-20 rounded-lg bg-[#E5EDE3]" />
                        </div>
                    ))}
                </div>

                <div className="rounded-2xl border border-[#E5EDE3] bg-white p-4 shadow-sm sm:p-5">
                    <div>
                        <div className="h-6 w-40 rounded bg-[#E5EDE3]" />
                        <div className="mt-2 h-4 w-64 max-w-full rounded bg-[#EDF2E9]" />
                    </div>

                    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="h-11 rounded-xl border border-[#DDE7D9] bg-[#FFFCF6] sm:col-span-2 lg:col-span-1" />
                        <div className="h-11 rounded-xl border border-[#DDE7D9] bg-[#FFFCF6]" />
                        <div className="h-11 rounded-xl border border-[#DDE7D9] bg-[#FFFCF6]" />
                        <div className="h-11 rounded-xl border border-[#DDE7D9] bg-[#FFFCF6]" />
                    </div>

                    <div className="mt-5 space-y-4">
                        {Array.from({ length: 3 }).map((_, index) => (
                            <div
                                key={index}
                                className="rounded-2xl border border-[#E5EDE3] bg-white p-4 shadow-sm sm:p-5 lg:p-6"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <div className="h-4 w-36 rounded bg-[#E5EDE3]" />
                                        <div className="h-7 w-24 rounded-full bg-[#FDECCB]" />
                                    </div>

                                    <div className="h-4 w-28 rounded bg-[#EDF2E9]" />
                                </div>

                                <div className="mt-4">
                                    <div className="h-6 w-64 max-w-full rounded bg-[#E5EDE3]" />
                                    <div className="mt-2 h-4 w-52 max-w-full rounded bg-[#EDF2E9]" />
                                </div>

                                <div className="mt-4 h-8 w-32 rounded-lg bg-[#E5F2E1]" />

                                <div className="mt-5 grid grid-cols-1 gap-4 rounded-xl border border-[#E5EDE3] bg-[#F4F8F0] p-4 sm:grid-cols-2 sm:p-5">
                                    <div>
                                        <div className="h-3 w-28 rounded bg-[#DDE7D9]" />
                                        <div className="mt-2 h-8 w-36 rounded bg-[#DCEBD7]" />
                                    </div>

                                    <div className="sm:text-right">
                                        <div className="h-3 w-24 rounded bg-[#DDE7D9] sm:ml-auto" />
                                        <div className="mt-2 h-7 w-28 rounded-full bg-[#FDECCB] sm:ml-auto" />
                                    </div>

                                    <div className="border-t border-[#DDE7D9] pt-3 sm:col-span-2">
                                        <div className="h-3 w-24 rounded bg-[#DDE7D9]" />
                                        <div className="mt-2 h-4 w-64 max-w-full rounded bg-[#E5EDE3]" />
                                    </div>

                                    <div className="border-t border-[#DDE7D9] pt-3 sm:col-span-2">
                                        <div className="h-3 w-24 rounded bg-[#DDE7D9]" />
                                        <div className="mt-2 h-4 w-36 rounded bg-[#E5EDE3]" />
                                    </div>
                                </div>

                                <div className="mt-5 flex flex-col gap-3 border-t border-[#E8EDE4] pt-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="h-4 w-52 rounded bg-[#EDF2E9]" />

                                    <div className="flex flex-col gap-2 sm:flex-row">
                                        <div className="h-10 w-full rounded-xl border border-[#DDE7D9] bg-[#F5F8F2] sm:w-32" />
                                        <div className="h-10 w-full rounded-xl bg-[#DCEBD7] sm:w-36" />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-5 flex justify-center">
                        <div className="h-4 w-48 rounded bg-[#EDF2E9]" />
                    </div>
                </div>
            </div>
        </main>
    );
}