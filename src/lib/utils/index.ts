/**
 * WhatsApp AI Assistant - Utility Functions
 * Güvenli, yeniden kullanılabilir yardımcı fonksiyonlar
 */

import { ApiResponse } from '@/types';

// ===========================================
// API YANIT OLUŞTURUCULAR
// ===========================================

/**
 * Başarılı API yanıtı oluşturur
 */
export function successResponse<T>(data: T, meta?: Record<string, unknown>): ApiResponse<T> {
    return {
        success: true,
        data,
        meta: {
            timestamp: new Date().toISOString(),
            request_id: generateRequestId(),
            ...meta,
        },
    };
}

/**
 * Hata API yanıtı oluşturur
 */
export function errorResponse(
    code: string,
    message: string,
    details?: unknown
): ApiResponse<never> {
    return {
        success: false,
        error: {
            code,
            message,
            details,
        },
        meta: {
            timestamp: new Date().toISOString(),
            request_id: generateRequestId(),
        },
    };
}

// ===========================================
// DOĞRULAMA FONKSİYONLARI
// ===========================================

/**
 * Türkiye telefon numarasını doğrular ve formatlar
 * @param phone - Telefon numarası
 * @returns Formatlanmış numara veya null
 */
export function validateAndFormatPhone(phone: string): string | null {
    // Tüm boşlukları ve özel karakterleri kaldır
    const cleaned = phone.replace(/[\s\-\(\)\.]/g, '');

    // Türkiye numarası formatları:
    // 05XX XXX XXXX
    // 5XX XXX XXXX
    // +90 5XX XXX XXXX
    // 90 5XX XXX XXXX

    let normalized = cleaned;

    // Başında + varsa kaldır
    if (normalized.startsWith('+')) {
        normalized = normalized.slice(1);
    }

    // 90 ile başlıyorsa (Türkiye kodu)
    if (normalized.startsWith('90') && normalized.length === 12) {
        return normalized;
    }

    // 0 ile başlıyorsa (yerel format)
    if (normalized.startsWith('0') && normalized.length === 11) {
        return '9' + normalized; // 05XX -> 905XX
    }

    // 5 ile başlıyorsa (kısa format)
    if (normalized.startsWith('5') && normalized.length === 10) {
        return '90' + normalized;
    }

    // Geçersiz format
    return null;
}

/**
 * E-posta adresini doğrular
 */
export function validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * String'in boş olmadığını kontrol eder
 */
export function isNotEmpty(value: unknown): boolean {
    if (typeof value === 'string') {
        return value.trim().length > 0;
    }
    return value !== null && value !== undefined;
}

// ===========================================
// FORMATLAMA FONKSİYONLARI
// ===========================================

/**
 * Telefon numarasını görüntüleme formatına çevirir
 * @param phone - 905XXXXXXXXX formatında numara
 * @returns +90 5XX XXX XX XX formatında numara
 */
export function formatPhoneForDisplay(phone: string): string {
    if (!phone || phone.length !== 12) return phone;

    // 905XXXXXXXXX -> +90 5XX XXX XX XX
    return `+${phone.slice(0, 2)} ${phone.slice(2, 5)} ${phone.slice(5, 8)} ${phone.slice(8, 10)} ${phone.slice(10)}`;
}

/**
 * Tarihi Türkçe formatında gösterir
 */
export function formatDateTR(date: string | Date): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString('tr-TR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
}

/**
 * Tarihi ve saati Türkçe formatında gösterir
 */
export function formatDateTimeTR(date: string | Date): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString('tr-TR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

/**
 * Relative zaman gösterimi (5 dakika önce, 2 saat önce, vb.)
 */
export function formatRelativeTime(date: string | Date): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffSeconds = Math.floor(diffMs / 1000);
    const diffMinutes = Math.floor(diffSeconds / 60);
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffSeconds < 60) {
        return 'Az önce';
    } else if (diffMinutes < 60) {
        return `${diffMinutes} dakika önce`;
    } else if (diffHours < 24) {
        return `${diffHours} saat önce`;
    } else if (diffDays < 7) {
        return `${diffDays} gün önce`;
    } else {
        return formatDateTR(d);
    }
}

// ===========================================
// GÜVENLİK FONKSİYONLARI
// ===========================================

/**
 * Rastgele request ID oluşturur
 */
export function generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Hassas bilgileri maskeler
 * @param text - Maskelenecek metin
 * @returns Maskelenmiş metin
 */
export function maskSensitiveInfo(text: string): string {
    let masked = text;

    // Telefon numaralarını maskele
    masked = masked.replace(/(\+?9?0?\s?)?(5\d{2})[\s\-]?\d{3}[\s\-]?\d{2}[\s\-]?\d{2}/g,
        (_match, prefix, start) => `${prefix || ''}${start} *** ** **`);

    // E-postaları maskele
    masked = masked.replace(/([a-zA-Z0-9._%+-]+)@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g,
        (_match, local, domain) => `${local.slice(0, 2)}***@${domain}`);

    // Kredi kartı numaralarını maskele
    masked = masked.replace(/\b(\d{4})[\s\-]?\d{4}[\s\-]?\d{4}[\s\-]?(\d{4})\b/g,
        (_match, first, last) => `${first} **** **** ${last}`);

    return masked;
}

/**
 * XSS saldırılarına karşı HTML escape
 */
export function escapeHtml(text: string): string {
    const map: Record<string, string> = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;',
    };
    return text.replace(/[&<>"']/g, (char) => map[char]);
}

// ===========================================
// TEXT İŞLEME FONKSİYONLARI
// ===========================================

/**
 * Metni belirli uzunlukta keser
 */
export function truncate(text: string, maxLength: number, suffix = '...'): string {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength - suffix.length) + suffix;
}

/**
 * Türkçe karakterleri normalize eder (arama için)
 */
export function normalizeTurkish(text: string): string {
    return text
        .replace(/İ/g, 'i')
        .replace(/I/g, 'i')
        .replace(/ı/g, 'i')
        .replace(/Ğ/g, 'g')
        .replace(/ğ/g, 'g')
        .replace(/Ü/g, 'u')
        .replace(/ü/g, 'u')
        .replace(/Ş/g, 's')
        .replace(/ş/g, 's')
        .replace(/Ö/g, 'o')
        .replace(/ö/g, 'o')
        .replace(/Ç/g, 'c')
        .replace(/ç/g, 'c')
        .toLowerCase();
}

/**
 * Anahtar kelime eşleştirmesi yapar
 */
export function matchKeywords(text: string, keywords: string[]): boolean {
    const normalizedText = normalizeTurkish(text);
    return keywords.some(keyword =>
        normalizedText.includes(normalizeTurkish(keyword))
    );
}

// ===========================================
// RATE LIMITING YARDIMCILARI
// ===========================================

/**
 * Basit in-memory rate limiter
 * Production'da Redis kullanılmalı
 */
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(
    key: string,
    maxRequests: number,
    windowMs: number
): { allowed: boolean; remaining: number; resetAt: number } {
    const now = Date.now();
    const record = rateLimitStore.get(key);

    if (!record || now > record.resetAt) {
        // Yeni pencere başlat
        rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
        return { allowed: true, remaining: maxRequests - 1, resetAt: now + windowMs };
    }

    if (record.count >= maxRequests) {
        // Limit aşıldı
        return { allowed: false, remaining: 0, resetAt: record.resetAt };
    }

    // İzin ver ve sayacı artır
    record.count++;
    return { allowed: true, remaining: maxRequests - record.count, resetAt: record.resetAt };
}

// ===========================================
// ENVIRONMENT KONTROLLERI
// ===========================================

/**
 * Gerekli environment değişkenlerini kontrol eder
 */
export function validateEnvVariables(required: string[]): void {
    const missing = required.filter(key => !process.env[key]);

    if (missing.length > 0) {
        throw new Error(
            `Missing required environment variables: ${missing.join(', ')}. ` +
            `Please check your .env.local file.`
        );
    }
}

/**
 * Production modunda mıyız?
 */
export function isProduction(): boolean {
    return process.env.NODE_ENV === 'production';
}

/**
 * Development modunda mıyız?
 */
export function isDevelopment(): boolean {
    return process.env.NODE_ENV === 'development';
}
