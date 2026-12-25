export default function MapSkeleton() {
    return (
        <div className="h-[400px] w-full animate-pulse overflow-hidden rounded-xl border border-[#E5F2E1] bg-[#E5F2E1]">
            <div className="flex h-full items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-[#166534]/20" />
                    <div className="h-3 w-32 rounded-full bg-[#166534]/20" />
                    <div className="h-2 w-24 rounded-full bg-[#166534]/10" />
                </div>
            </div>
        </div>
    );
}
