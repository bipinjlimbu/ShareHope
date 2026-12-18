export default function AssignedTasksSkeleton() {
    return (
        <main className="min-h-screen w-full bg-[#FFFCF6] px-1.5 py-3 sm:px-2.5 sm:py-4 lg:px-3 xl:px-4 2xl:px-5">
            <div className="mx-auto w-full max-w-[1600px] animate-pulse space-y-6">
                {/* Header skeleton */}
                <div className="rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm sm:p-7 lg:p-8">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                        <div className="w-full">
                            <div className="h-9 w-64 max-w-full rounded-lg bg-[#E5EDE3]" />
                            <div className="mt-3 h-4 w-80 max-w-full rounded bg-[#F1F7ED]" />
                        </div>

                        <div className="flex items-center gap-3 rounded-xl border border-[#E5EDE3] bg-[#F5F9F2] px-5 py-3.5">
                            <div className="h-10 w-10 shrink-0 rounded-xl bg-[#E5EDE3]" />

                            <div>
                                <div className="h-6 w-12 rounded bg-[#E5EDE3]" />
                                <div className="mt-2 h-3 w-28 rounded bg-[#F1F7ED]" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Statistics skeleton */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[1, 2, 3, 4].map((item) => (
                        <div
                            key={item}
                            className="rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm"
                        >
                            <div className="flex items-center justify-between">
                                <div className="h-4 w-28 rounded bg-[#E5EDE3]" />
                                <div className="h-10 w-10 rounded-xl bg-[#F1F7ED]" />
                            </div>

                            <div className="mt-4 h-9 w-16 rounded bg-[#E5EDE3]" />
                        </div>
                    ))}
                </div>

                {/* Task records skeleton */}
                <div className="rounded-2xl border border-[#E5EDE3] bg-white p-4 shadow-sm sm:p-5">
                    <div className="flex flex-col gap-3">
                        <div>
                            <div className="h-6 w-48 rounded bg-[#E5EDE3]" />
                            <div className="mt-2 h-4 w-72 max-w-full rounded bg-[#F1F7ED]" />
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            <div className="h-11 rounded-xl bg-[#F1F7ED] sm:col-span-2 lg:col-span-1" />
                            <div className="h-11 rounded-xl bg-[#F1F7ED]" />
                            <div className="h-11 rounded-xl bg-[#F1F7ED]" />
                        </div>
                    </div>

                    <div className="mt-5 space-y-4">
                        {[1, 2].map((item) => (
                            <div
                                key={item}
                                className="overflow-hidden rounded-2xl border border-[#E5EDE3] bg-white"
                            >
                                <div className="space-y-5 p-4 sm:p-5 lg:p-6">
                                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                        <div className="w-full">
                                            <div className="flex flex-wrap gap-2">
                                                <div className="h-5 w-36 rounded bg-[#E5EDE3]" />
                                                <div className="h-6 w-32 rounded-full bg-[#F1F7ED]" />
                                            </div>

                                            <div className="mt-4 h-6 w-64 max-w-full rounded bg-[#E5EDE3]" />

                                            <div className="mt-3 flex flex-wrap gap-3">
                                                <div className="h-4 w-32 rounded bg-[#F1F7ED]" />
                                                <div className="h-4 w-36 rounded bg-[#F1F7ED]" />
                                            </div>
                                        </div>

                                        <div className="h-9 w-32 rounded-xl bg-[#F1F7ED]" />
                                    </div>

                                    <div className="rounded-xl border border-[#E5EDE3] bg-[#F7FAF5] p-4 sm:p-5">
                                        <div className="mb-4 flex items-center justify-between">
                                            <div className="h-4 w-32 rounded bg-[#E5EDE3]" />
                                            <div className="h-6 w-16 rounded-lg bg-white" />
                                        </div>

                                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                            {[1, 2].map((itemCard) => (
                                                <div
                                                    key={itemCard}
                                                    className="flex items-start gap-3 rounded-xl border border-[#E5EDE3] bg-white p-3"
                                                >
                                                    <div className="h-10 w-10 shrink-0 rounded-xl bg-[#E5EDE3]" />

                                                    <div className="flex-1 space-y-2">
                                                        <div className="h-4 w-32 max-w-full rounded bg-[#E5EDE3]" />
                                                        <div className="h-3 w-24 rounded bg-[#F1F7ED]" />
                                                        <div className="h-3 w-40 max-w-full rounded bg-[#F1F7ED]" />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        <div className="rounded-xl border border-[#E5EDE3] p-3">
                                            <div className="h-3 w-28 rounded bg-[#F1F7ED]" />
                                            <div className="mt-2 h-4 w-40 max-w-full rounded bg-[#E5EDE3]" />
                                        </div>

                                        <div className="rounded-xl border border-[#E5EDE3] p-3">
                                            <div className="h-3 w-28 rounded bg-[#F1F7ED]" />
                                            <div className="mt-2 h-6 w-32 rounded-full bg-[#E5EDE3]" />
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-3 border-t border-[#E8EDE4] bg-[#FAFCF8] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                                    <div className="h-4 w-20 rounded bg-[#E5EDE3]" />

                                    <div className="flex flex-col gap-2 sm:flex-row">
                                        <div className="h-10 w-full rounded-xl bg-[#E5EDE3] sm:w-32" />
                                        <div className="h-10 w-full rounded-xl bg-[#E5EDE3] sm:w-40" />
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