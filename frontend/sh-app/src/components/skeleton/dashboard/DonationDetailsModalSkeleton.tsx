export default function DonationDetailsModalSkeleton() {
    return (
        <div className="animate-pulse space-y-5">
            <div className="flex items-start justify-between gap-4">
                <div className="w-full space-y-2">
                    <div className="h-6 w-2/3 rounded-lg bg-[#E5EDE3]" />
                    <div className="h-4 w-1/3 rounded-lg bg-[#E5EDE3]" />
                </div>
                <div className="h-8 w-8 shrink-0 rounded-lg bg-[#E5EDE3]" />
            </div>

            <div className="rounded-xl border border-[#E5EDE3] p-4">
                <div className="h-4 w-1/3 rounded bg-[#E5EDE3]" />
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {Array.from({ length: 4 }).map((_, index) => (
                        <div key={index} className="space-y-2">
                            <div className="h-3 w-1/3 rounded bg-[#E5EDE3]" />
                            <div className="h-4 w-2/3 rounded bg-[#E5EDE3]" />
                        </div>
                    ))}
                </div>
            </div>

            <div className="rounded-xl border border-[#E5EDE3] p-4">
                <div className="h-4 w-1/3 rounded bg-[#E5EDE3]" />
                <div className="mt-4 space-y-3">
                    {Array.from({ length: 2 }).map((_, index) => (
                        <div key={index} className="h-16 rounded-xl bg-[#F1F7ED]" />
                    ))}
                </div>
            </div>

            <div className="flex justify-end">
                <div className="h-10 w-24 rounded-xl bg-[#E5EDE3]" />
            </div>
        </div>
    );
}