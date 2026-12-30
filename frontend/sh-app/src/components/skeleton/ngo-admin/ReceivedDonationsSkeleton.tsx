"use client";

export default function ReceivedDonationsSkeleton() {
    return (
        <main className="min-h-screen w-full bg-[#FFFCF6] px-1.5 py-3 sm:px-2.5 sm:py-4 lg:px-3 xl:px-4 2xl:px-5">
            <div className="mx-auto w-full max-w-[1600px] space-y-6">
                {/* Header */}
                <div className="rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm sm:p-7 lg:p-8">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                        <div className="space-y-3">
                            <div className="h-9 w-64 animate-pulse rounded-lg bg-[#E8EDE4]" />
                            <div className="h-4 w-80 max-w-full animate-pulse rounded-md bg-[#EDF1E9]" />
                        </div>

                        <div className="flex items-center gap-3 rounded-xl border border-[#E5EDE3] bg-[#F5F9F2] px-5 py-3.5">
                            <div className="h-10 w-10 animate-pulse rounded-xl bg-[#DDEBD7]" />

                            <div className="space-y-2">
                                <div className="h-6 w-12 animate-pulse rounded-md bg-[#DDEBD7]" />
                                <div className="h-3 w-24 animate-pulse rounded-md bg-[#E8EDE4]" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Statistics */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[1, 2, 3, 4].map((item) => (
                        <div
                            key={item}
                            className="rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm"
                        >
                            <div className="flex items-center justify-between">
                                <div className="h-4 w-28 animate-pulse rounded-md bg-[#E8EDE4]" />
                                <div className="h-10 w-10 animate-pulse rounded-xl bg-[#E5F2E1]" />
                            </div>

                            <div className="mt-4 h-9 w-16 animate-pulse rounded-md bg-[#DDEBD7]" />
                        </div>
                    ))}
                </div>

                {/* Donation Records */}
                <div className="rounded-2xl border border-[#E5EDE3] bg-white p-4 shadow-sm sm:p-5">
                    <div className="flex flex-col gap-3">
                        <div className="space-y-2">
                            <div className="h-6 w-40 animate-pulse rounded-md bg-[#E8EDE4]" />
                            <div className="h-4 w-64 max-w-full animate-pulse rounded-md bg-[#EDF1E9]" />
                        </div>

                        {/* Filters */}
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            {[1, 2, 3, 4].map((item) => (
                                <div
                                    key={item}
                                    className={`h-11 animate-pulse rounded-xl border border-[#E5EDE3] bg-[#F5F8F2] ${item === 1 ? "sm:col-span-2 lg:col-span-1" : ""
                                        }`}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Donation Cards */}
                    <div className="mt-5 space-y-4">
                        {[1, 2, 3].map((item) => (
                            <div
                                key={item}
                                className="rounded-2xl border border-[#E5EDE3] bg-white p-4 shadow-sm sm:p-5 lg:p-6"
                            >
                                {/* Reference and Date */}
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <div className="h-4 w-32 animate-pulse rounded-md bg-[#E8EDE4]" />
                                        <div className="h-6 w-20 animate-pulse rounded-full bg-[#F3EBD5]" />
                                    </div>

                                    <div className="h-4 w-28 animate-pulse rounded-md bg-[#EDF1E9]" />
                                </div>

                                {/* Campaign and Donor */}
                                <div className="mt-4 space-y-2">
                                    <div className="h-6 w-72 max-w-full animate-pulse rounded-md bg-[#E8EDE4]" />
                                    <div className="h-4 w-56 max-w-full animate-pulse rounded-md bg-[#EDF1E9]" />
                                </div>

                                {/* Donation Type */}
                                <div className="mt-4">
                                    <div className="h-7 w-32 animate-pulse rounded-lg bg-[#E5F2E1]" />
                                </div>

                                {/* Donation Details */}
                                <div className="mt-5 rounded-xl border border-[#E5EDE3] bg-[#F4F8F0] p-4 sm:p-5">
                                    <div className="space-y-3">
                                        <div className="h-4 w-24 animate-pulse rounded-md bg-[#E0EBDD]" />

                                        <div className="rounded-xl border border-[#E5EDE3] bg-white p-4">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="w-full space-y-3">
                                                    <div className="h-5 w-44 max-w-full animate-pulse rounded-md bg-[#E8EDE4]" />
                                                    <div className="h-4 w-32 animate-pulse rounded-md bg-[#EDF1E9]" />
                                                </div>

                                                <div className="h-7 w-20 shrink-0 animate-pulse rounded-lg bg-[#E5F2E1]" />
                                            </div>

                                            <div className="mt-4 border-t border-[#E8EDE4] pt-3">
                                                <div className="h-3 w-24 animate-pulse rounded-md bg-[#EDF1E9]" />
                                                <div className="mt-2 h-4 w-full max-w-md animate-pulse rounded-md bg-[#E8EDE4]" />
                                            </div>

                                            {/* Pickup Address */}
                                            <div className="mt-3 border-t border-[#E8EDE4] pt-3">
                                                <div className="h-3 w-28 animate-pulse rounded-md bg-[#EDF1E9]" />
                                                <div className="mt-2 h-4 w-full max-w-lg animate-pulse rounded-md bg-[#E8EDE4]" />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="mt-5 flex flex-col gap-3 border-t border-[#E8EDE4] pt-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="h-4 w-40 animate-pulse rounded-md bg-[#EDF1E9]" />

                                    <div className="flex flex-wrap gap-2">
                                        <div className="h-10 w-32 animate-pulse rounded-xl bg-[#E5F2E1]" />
                                        <div className="h-10 w-32 animate-pulse rounded-xl bg-[#DDEBD7]" />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Footer */}
                    <div className="mt-5 flex justify-center">
                        <div className="h-3 w-64 max-w-full animate-pulse rounded-md bg-[#EDF1E9]" />
                    </div>
                </div>
            </div>
        </main>
    );
}