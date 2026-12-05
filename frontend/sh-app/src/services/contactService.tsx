import { authFetch } from "@/lib/api";
import type {
    ContactPayload,
    ContactResponse,
    ContactErrors,
    ContactEmailVerificationPayload,
    ContactEmailVerificationResponse,
    ContactEmailVerificationErrors,
    ContactEmailOTPVerificationPayload,
} from "@/types/contact";

export async function sendContactMessage(
    payload: ContactPayload
): Promise<ContactResponse> {
    try {
        return (await authFetch("/contact/", {
            method: "POST",
            body: JSON.stringify(payload),
        })) as ContactResponse;
    } catch (error: unknown) {
        throw error as ContactErrors;
    }
}

export async function sendContactVerificationOTP(
    payload: ContactEmailVerificationPayload
): Promise<ContactEmailVerificationResponse> {
    try {
        return (await authFetch("/contact/verify-email/", {
            method: "POST",
            body: JSON.stringify(payload),
        })) as ContactEmailVerificationResponse;
    } catch (error: unknown) {
        throw error as ContactEmailVerificationErrors;
    }
}

export async function verifyContactEmailOTP(
    payload: ContactEmailOTPVerificationPayload
): Promise<ContactEmailVerificationResponse> {
    try {
        return (await authFetch("/contact/verify-email/", {
            method: "PATCH",
            body: JSON.stringify(payload),
        })) as ContactEmailVerificationResponse;
    } catch (error: unknown) {
        throw error as ContactEmailVerificationErrors;
    }
}

export async function resendContactVerificationOTP(
    payload: ContactEmailVerificationPayload
): Promise<ContactEmailVerificationResponse> {
    try {
        return (await authFetch("/contact/", {
            method: "PATCH",
            body: JSON.stringify(payload),
        })) as ContactEmailVerificationResponse;
    } catch (error: unknown) {
        throw error as ContactEmailVerificationErrors;
    }
}