import Link from "next/link";

type DonationResultPageProps = {
    searchParams: Promise<{
        status?: string;
        reference?: string;
    }>;
};

export const instant = false;

export default async function DonationResultPage({ searchParams }: DonationResultPageProps) {
    const params = await searchParams;
    const status = params.status?.toUpperCase();
    const reference = params.reference;

    const isSuccess = status === "SUCCESS";
    const isFailed = status === "FAILED";

    return (
        <main className="min-h-[80vh] flex items-center justify-center bg-[#FFFCF6] px-4 py-12">
            <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
                <div
                    className={`mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full text-4xl ${isSuccess
                        ? "bg-green-100 text-green-600"
                        : isFailed
                            ? "bg-red-100 text-red-600"
                            : "bg-gray-100 text-gray-500"
                        }`}
                >
                    {isSuccess ? "✓" : isFailed ? "✕" : "!"}
                </div>

                <h1 className="mb-3 text-2xl font-bold text-[#183B2A]">
                    {isSuccess
                        ? "Payment Successful!"
                        : isFailed
                            ? "Payment Failed!"
                            : "Payment Status"}
                </h1>

                <p className="mb-6 text-sm leading-6 text-gray-600">
                    {isSuccess
                        ? "Thank you for your donation. Your payment has been successfully completed."
                        : isFailed
                            ? "Your payment could not be completed. Please try again if you still wish to donate."
                            : "We could not determine the status of your payment. Please contact support if you need assistance."}
                </p>

                {reference && (
                    <div className="mb-6 rounded-lg bg-gray-50 p-4 text-left">
                        <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-500">
                            Payment Reference
                        </p>
                        <p className="break-all text-sm font-semibold text-gray-800">
                            {reference}
                        </p>
                    </div>
                )}

                <div className="flex flex-col gap-3">
                    <Link
                        href="/campaigns"
                        className="rounded-lg bg-[#166534] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#14532D]"
                    >
                        Explore Campaigns
                    </Link>

                    <Link
                        href="/"
                        className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                    >
                        Back to Home
                    </Link>
                </div>
            </div>
        </main>
    );
}