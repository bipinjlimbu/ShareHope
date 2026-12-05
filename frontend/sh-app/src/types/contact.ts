export interface ContactPayload {
    name: string;
    email: string;
    message: string;
}

export interface ContactResponse {
    message: string;
}

export interface ContactErrors {
    name?: string;
    email?: string;
    message?: string;
    general?: string;
    [key: string]: string | undefined;
}

export interface ContactEmailVerificationPayload {
    email: string;
}

export interface ContactEmailVerificationResponse {
    message: string;
}

export interface ContactEmailVerificationErrors {
    email?: string;
    error?: string;
    general?: string;
    [key: string]: string | undefined;
}

export interface ContactEmailOTPVerificationPayload {
    email: string;
    otp: string;
}
