import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
    // Eğer kütüphaneler yoksa basit birleştirme yap (Fallback)
    try {
        return twMerge(clsx(inputs))
    } catch (e) {
        return inputs.filter(Boolean).join(" ")
    }
}

// Fallback response helpers if needed
export function successResponse(data: any) {
    return { success: true, data };
}

export function errorResponse(code: string, message: string, details?: any) {
    return { success: false, error: message, code, details };
}

export function validateEmail(email: string) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

export function validateAndFormatPhone(phone: string): string | null {
    // Remove all non-numeric characters
    const cleaned = phone.replace(/\D/g, '');

    // Check length (Turkey standard: 10 digits without 0, 11 with 0, or 12 with 90)
    // We want to standardize to 90XXXXXXXXXX

    if (cleaned.length === 10) {
        return '90' + cleaned;
    } else if (cleaned.length === 11 && cleaned.startsWith('0')) {
        return '90' + cleaned.substring(1);
    } else if (cleaned.length === 12 && cleaned.startsWith('90')) {
        return cleaned;
    }

    // For now, only accept simple validation, return null if invalid
    return null;
}
