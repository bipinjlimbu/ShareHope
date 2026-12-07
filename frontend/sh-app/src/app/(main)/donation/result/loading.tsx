export default function DonationResultLoading() {
    return (
        <main className="min-h-[80vh] flex items-center justify-center bg-[#FFFCF6] px-4 py-12">
            <div className="w-full max-w-lg animate-pulse rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
                <div className="mx-auto mb-6 h-20 w-20 rounded-full bg-gray-200" />

                <div className="mx-auto mb-3 h-7 w-56 rounded bg-gray-200" />

                <div className="mx-auto mb-2 h-4 w-full max-w-sm rounded bg-gray-200" />
                <div className="mx-auto mb-6 h-4 w-4/5 rounded bg-gray-200" />

                <div className="mb-6 rounded-lg bg-gray-50 p-4 text-left">
                    <div className="mb-2 h-3 w-32 rounded bg-gray-200" />
                    <div className="h-4 w-full rounded bg-gray-200" />
                </div>

                <div className="flex flex-col gap-3">
                    <div className="h-12 w-full rounded-lg bg-gray-200" />
                    <div className="h-12 w-full rounded-lg bg-gray-200" />
                </div>
            </div>
        </main>
    );
}
