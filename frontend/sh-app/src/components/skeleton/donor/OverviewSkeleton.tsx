export default function OverviewSkeleton() {
    return (
        <main className="min-h-screen w-full bg-[#FFFCF6] px-1.5 py-3 sm:px-2.5 sm:py-4 lg:px-3 xl:px-4 2xl:px-5">
            <div className="mx-auto w-full max-w-[1600px] animate-pulse space-y-7">
                <header className="flex flex-col justify-between gap-5 rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-7 lg:p-8">
                    <div className="w-full space-y-3">
                        <div className="h-4 w-36 rounded bg-[#E5EDE3]" />
                        <div className="h-9 w-64 max-w-full rounded-lg bg-[#E5EDE3] sm:h-11" />
                        <div className="h-4 w-full max-w-xl rounded bg-[#EDF2E9]" />
                        <div className="h-4 w-4/5 max-w-lg rounded bg-[#EDF2E9]" />
                    </div>

                    <div className="flex w-full flex-col gap-3 sm:w-auto">
                        <div className="flex items-center gap-3 rounded-xl border border-[#E5EDE3] bg-[#F5F9F2] px-5 py-3.5">
                            <div className="h-10 w-10 rounded-xl bg-[#E5EDE3]" />
                            <div className="space-y-2">
                                <div className="h-4 w-28 rounded bg-[#E5EDE3]" />
                                <div className="h-3 w-12 rounded bg-[#EDF2E9]" />
                            </div>
                        </div>

                        <div className="h-11 w-full rounded-xl bg-[#E5EDE3]" />
                    </div>
                </header>

                <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, index) => (
                        <div
                            key={index}
                            className="rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm sm:p-6"
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div className="min-w-0 flex-1 space-y-3">
                                    <div className="h-4 w-32 rounded bg-[#E5EDE3]" />
                                    <div className="h-8 w-28 rounded bg-[#E5EDE3]" />
                                </div>

                                <div className="h-12 w-12 shrink-0 rounded-2xl bg-[#E5F2E1]" />
                            </div>

                            <div className="mt-4 h-3 w-40 max-w-full rounded bg-[#EDF2E9]" />
                        </div>
                    ))}
                </section>

                <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                    <div className="rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm sm:p-6 xl:col-span-2">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="space-y-2">
                                <div className="h-5 w-44 rounded bg-[#E5EDE3]" />
                                <div className="h-3 w-64 max-w-full rounded bg-[#EDF2E9]" />
                            </div>

                            <div className="h-16 w-28 rounded-xl bg-[#F5F9F2]" />
                        </div>

                        <div className="mt-8 space-y-3">
                            <div className="flex justify-between gap-3">
                                <div className="h-4 w-36 rounded bg-[#EDF2E9]" />
                                <div className="h-4 w-20 rounded bg-[#EDF2E9]" />
                            </div>

                            <div className="h-3 w-full rounded-full bg-[#EDF2E9]" />
                        </div>

                        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {Array.from({ length: 2 }).map((_, index) => (
                                <div
                                    key={index}
                                    className="flex items-center gap-3 rounded-xl border border-[#E5EDE3] bg-[#FCFDFB] p-4"
                                >
                                    <div className="h-10 w-10 rounded-xl bg-[#E5F2E1]" />
                                    <div className="space-y-2">
                                        <div className="h-3 w-32 rounded bg-[#EDF2E9]" />
                                        <div className="h-6 w-10 rounded bg-[#E5EDE3]" />
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-6 border-t border-[#EDF2E9] pt-4">
                            <div className="h-3 w-48 rounded bg-[#EDF2E9]" />
                        </div>
                    </div>

                    <div className="rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm sm:p-6">
                        <div className="space-y-2">
                            <div className="h-5 w-36 rounded bg-[#E5EDE3]" />
                            <div className="h-3 w-48 max-w-full rounded bg-[#EDF2E9]" />
                        </div>

                        <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-[#E9DCC0] bg-[#FBF6EA] p-4">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-xl bg-[#E9DCC0]" />
                                <div className="space-y-2">
                                    <div className="h-3 w-32 rounded bg-[#E9DCC0]" />
                                    <div className="h-3 w-28 rounded bg-[#F1E7D2]" />
                                </div>
                            </div>

                            <div className="h-7 w-7 rounded bg-[#E9DCC0]" />
                        </div>

                        <div className="mt-4 space-y-4">
                            {Array.from({ length: 3 }).map((_, index) => (
                                <div
                                    key={index}
                                    className="flex items-center gap-3 p-3"
                                >
                                    <div className="h-10 w-10 shrink-0 rounded-xl bg-[#F4EBD8]" />
                                    <div className="min-w-0 flex-1 space-y-2">
                                        <div className="h-3 w-24 rounded bg-[#E5EDE3]" />
                                        <div className="h-3 w-full rounded bg-[#EDF2E9]" />
                                        <div className="h-2.5 w-20 rounded bg-[#EDF2E9]" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="overflow-hidden rounded-2xl border border-[#E5EDE3] bg-white shadow-sm">
                    <div className="border-b border-[#E5EDE3] px-5 py-5 sm:px-6">
                        <div className="h-5 w-40 rounded bg-[#E5EDE3]" />
                        <div className="mt-2 h-3 w-64 max-w-full rounded bg-[#EDF2E9]" />
                    </div>

                    <div className="divide-y divide-[#EDF2E9]">
                        {Array.from({ length: 4 }).map((_, index) => (
                            <div
                                key={index}
                                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                            >
                                <div className="flex min-w-0 items-start gap-3">
                                    <div className="h-11 w-11 shrink-0 rounded-xl bg-[#E5F2E1]" />

                                    <div className="min-w-0 flex-1 space-y-3">
                                        <div className="h-4 w-48 max-w-full rounded bg-[#E5EDE3]" />
                                        <div className="h-3 w-36 rounded bg-[#EDF2E9]" />
                                        <div className="h-3 w-56 max-w-full rounded bg-[#EDF2E9]" />
                                        <div className="h-3 w-20 rounded bg-[#EDF2E9]" />
                                    </div>
                                </div>

                                <div className="h-8 w-28 rounded-lg bg-[#E5F2E1]" />
                            </div>
                        ))}
                    </div>
                </section>

                <section className="grid grid-cols-1 gap-6 2xl:grid-cols-3">
                    <div className="rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm sm:p-6 2xl:col-span-2">
                        <div className="h-5 w-40 rounded bg-[#E5EDE3]" />
                        <div className="mt-2 h-3 w-64 max-w-full rounded bg-[#EDF2E9]" />

                        <div className="mt-5 space-y-4">
                            {Array.from({ length: 3 }).map((_, index) => (
                                <div
                                    key={index}
                                    className="flex items-start gap-3 p-3"
                                >
                                    <div className="h-10 w-10 shrink-0 rounded-xl bg-[#E5F2E1]" />
                                    <div className="min-w-0 flex-1 space-y-2">
                                        <div className="h-4 w-40 rounded bg-[#E5EDE3]" />
                                        <div className="h-3 w-full rounded bg-[#EDF2E9]" />
                                        <div className="h-3 w-24 rounded bg-[#EDF2E9]" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm sm:p-6">
                        <div className="h-5 w-36 rounded bg-[#E5EDE3]" />
                        <div className="mt-2 h-3 w-40 rounded bg-[#EDF2E9]" />

                        <div className="mt-5 space-y-3">
                            {Array.from({ length: 3 }).map((_, index) => (
                                <div
                                    key={index}
                                    className="flex items-start gap-3 rounded-xl border border-[#EDF2E9] p-3"
                                >
                                    <div className="h-10 w-10 shrink-0 rounded-xl bg-[#E5F2E1]" />
                                    <div className="min-w-0 flex-1 space-y-2">
                                        <div className="h-3 w-32 rounded bg-[#E5EDE3]" />
                                        <div className="h-3 w-full rounded bg-[#EDF2E9]" />
                                        <div className="h-3 w-4/5 rounded bg-[#EDF2E9]" />
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-5 h-24 rounded-xl bg-[#F5F9F2]" />
                    </div>
                </section>

                <section className="rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm sm:p-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3">
                            <div className="h-11 w-11 shrink-0 rounded-xl bg-[#E5F2E1]" />
                            <div className="space-y-2">
                                <div className="h-4 w-56 max-w-full rounded bg-[#E5EDE3]" />
                                <div className="h-3 w-72 max-w-full rounded bg-[#EDF2E9]" />
                            </div>
                        </div>

                        <div className="h-11 w-44 rounded-xl bg-[#E5EDE3]" />
                    </div>
                </section>
            </div>
        </main>
    );
}