export default function NGOStaffAssignmentUsersListModalSkeleton() {
    return (
        <div className="space-y-3 animate-pulse">
            {Array.from({ length: 5 }).map((_, index) => (
                <div
                    key={index}
                    className="flex flex-col gap-4 rounded-xl border border-[#E5EDE3] p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="h-11 w-11 shrink-0 rounded-full bg-[#E5EDE3]" />

                        <div className="min-w-0 flex-1 space-y-2">
                            <div className="h-3.5 w-32 rounded bg-[#E5EDE3]" />
                            <div className="h-3 w-24 rounded bg-[#EEF2EA]" />
                            <div className="h-3 w-40 max-w-full rounded bg-[#EEF2EA]" />
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                        <div className="h-6 w-16 rounded-full bg-[#E5F2E1]" />
                        <div className="h-10 w-20 rounded-xl bg-[#E5EDE3]" />
                    </div>
                </div>
            ))}
        </div>
    );
}