export default function ReceivedDonationsSkeleton() {
    return (
        <main className="min-h-screen w-full animate-pulse bg-[#FFFCF6] px-1.5 py-3 sm:px-2.5 sm:py-4 lg:px-3 xl:px-4 2xl:px-5">
            <div className="mx-auto w-full max-w-[1600px] space-y-6">
                <div className="flex flex-col gap-5 rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-7 lg:p-8">
                    <div className="min-w-0 flex-1">
                        <div className="h-9 w-64 rounded-lg bg-[#E8EDE4] sm:h-10" />
                        <div className="mt-3 h-4 w-80 max-w-full rounded bg-[#F0F3ED]" />
                    </div>

                    <div className="flex items-center gap-3 rounded-xl border border-[#D8E8D4] bg-[#F5F9F2] px-5 py-3.5">
                        <div className="h-10 w-10 rounded-xl bg-[#DDEBD8]" />
                        <div>
                            <div className="h-6 w-12 rounded bg-[#DDEBD8]" />
                            <div className="mt-2 h-3 w-24 rounded bg-[#E8EDE4]" />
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
                                <div className="h-4 w-28 rounded bg-[#E8EDE4]" />
                                <div className="h-10 w-10 rounded-xl bg-[#E5F2E1]" />
                            </div>
                            <div className="mt-4 h-9 w-16 rounded-lg bg-[#E8EDE4]" />
                        </div>
                    ))}
                </div>

                <div className="rounded-2xl border border-[#E5EDE3] bg-white p-4 shadow-sm sm:p-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <div className="h-6 w-44 rounded bg-[#E8EDE4]" />
                            <div className="mt-2 h-4 w-64 max-w-full rounded bg-[#F0F3ED]" />
                        </div>
                        <div className="h-10 w-full rounded-xl bg-[#F0F3ED] sm:max-w-xs" />
                    </div>

                    <div className="mt-5 space-y-4">
                        {[1, 2, 3].map((item) => (
                            <div
                                key={item}
                                className="rounded-2xl border border-[#E5EDE3] bg-white p-4 shadow-sm sm:p-5 lg:p-6"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <div className="h-4 w-36 rounded bg-[#E8EDE4]" />
                                        <div className="h-6 w-24 rounded-full bg-[#F0F3ED]" />
                                    </div>
                                    <div className="h-4 w-28 rounded bg-[#F0F3ED]" />
                                </div>

                                <div className="mt-4">
                                    <div className="h-6 w-64 max-w-full rounded bg-[#E8EDE4]" />
                                    <div className="mt-2 h-4 w-52 max-w-full rounded bg-[#F0F3ED]" />
                                </div>

                                <div className="mt-4 h-7 w-32 rounded-lg bg-[#E5F2E1]" />

                                <div className="mt-5 rounded-xl border border-[#E5EDE3] bg-[#F4F8F0] p-4 sm:p-5">
                                    {item % 2 === 0 ? (
                                        <div>
                                            <div className="mb-3 h-3 w-28 rounded bg-[#E0E9DC]" />

                                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                                {[1, 2].map((product) => (
                                                    <div
                                                        key={product}
                                                        className="flex items-center justify-between gap-3 rounded-xl border border-[#E5EDE3] bg-white p-3"
                                                    >
                                                        <div>
                                                            <div className="h-4 w-28 rounded bg-[#E8EDE4]" />
                                                            <div className="mt-2 h-3 w-16 rounded bg-[#F0F3ED]" />
                                                            <div className="mt-2 h-3 w-36 max-w-full rounded bg-[#F0F3ED]" />
                                                        </div>

                                                        <div className="h-6 w-14 rounded-lg bg-[#E5F2E1]" />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                                <div>
                                                    <div className="h-3 w-24 rounded bg-[#E0E9DC]" />
                                                    <div className="mt-2 h-7 w-36 rounded bg-[#E8EDE4]" />
                                                </div>

                                                <div>
                                                    <div className="h-3 w-24 rounded bg-[#E0E9DC] sm:ml-auto" />
                                                    <div className="mt-2 h-6 w-28 rounded-full bg-[#E8EDE4] sm:ml-auto" />
                                                </div>
                                            </div>

                                            <div className="mt-4 border-t border-[#DDE7D9] pt-3">
                                                <div className="h-3 w-28 rounded bg-[#E0E9DC]" />
                                                <div className="mt-2 h-4 w-52 max-w-full rounded bg-[#E8EDE4]" />
                                            </div>

                                            <div className="mt-4 border-t border-[#DDE7D9] pt-3">
                                                <div className="h-3 w-24 rounded bg-[#E0E9DC]" />
                                                <div className="mt-2 h-4 w-36 rounded bg-[#E8EDE4]" />
                                            </div>
                                        </>
                                    )}
                                </div>

                                <div className="mt-5 flex flex-col gap-3 border-t border-[#E8EDE4] pt-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="h-4 w-48 rounded bg-[#F0F3ED]" />
                                    <div className="flex flex-col gap-2 sm:flex-row">
                                        <div className="h-10 w-full rounded-xl bg-[#F0F3ED] sm:w-32" />
                                        <div className="h-10 w-full rounded-xl bg-[#DDEBD8] sm:w-36" />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </main>
    );
}