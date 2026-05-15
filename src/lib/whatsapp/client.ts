/**
 * WhatsApp AI Assistant - WhatsApp Cloud API Client
 * Meta WhatsApp Business Cloud API entegrasyonu
 */

import { WHATSAPP_CONFIG } from '@/config';

// ===========================================
// TİPLER
// ===========================================

interface SendMessageResponse {
    messaging_product: 'whatsapp';
    contacts: { input: string; wa_id: string }[];
    messages: { id: string }[];
}

interface WhatsAppError {
    error: {
        message: string;
        type: string;
        code: number;
        fbtrace_id: string;
    };
}

// ===========================================
// WHATSAPP CLIENT
// ===========================================

// ===========================================
// WHATSAPP CLIENT
// ===========================================

export class WhatsAppClient {
    private phoneNumberId: string;
    private accessToken: string;
    private baseUrl: string;

    constructor(phoneNumberId: string, accessToken: string) {
        // Fallback to environment variables if parameters are empty
        const finalPhoneId = phoneNumberId || process.env.WHATSAPP_PHONE_ID;
        const finalAccessToken = accessToken || process.env.WHATSAPP_ACCESS_TOKEN;

        if (!finalPhoneId || !finalAccessToken) {
            throw new Error(
                'Missing WhatsApp credentials. Phone ID and Access Token are required (checked both params and env vars).'
            );
        }

        this.phoneNumberId = finalPhoneId;
        this.accessToken = finalAccessToken;
        this.baseUrl = `${WHATSAPP_CONFIG.baseUrl}/${WHATSAPP_CONFIG.apiVersion}`;
    }

    /**
     * WhatsApp API'sine request gönderir
     */
    private async request<T>(
        endpoint: string,
        method: 'GET' | 'POST' = 'GET',
        body?: unknown
    ): Promise<T> {
        const url = `${this.baseUrl}/${endpoint}`;

        const response = await fetch(url, {
            method,
            headers: {
                'Authorization': `Bearer ${this.accessToken}`,
                'Content-Type': 'application/json',
            },
            body: body ? JSON.stringify(body) : undefined,
        });

        const data = await response.json();

        if (!response.ok) {
            const error = data as WhatsAppError;
            throw new Error(
                `WhatsApp API Error: ${error.error?.message || 'Unknown error'} (Code: ${error.error?.code})`
            );
        }

        return data as T;
    }

    // ===========================================
    // MESAJ GÖNDERME
    // ===========================================

    /**
     * Metin mesajı gönderir
     * @param to - Alıcı telefon numarası (905XXXXXXXXX formatında)
     * @param text - Gönderilecek mesaj
     * @returns Mesaj ID'si
     */
    async sendTextMessage(to: string, text: string): Promise<string> {
        // Mesaj uzunluğunu kontrol et
        if (text.length > WHATSAPP_CONFIG.maxMessageLength) {
            throw new Error(`Message too long. Maximum ${WHATSAPP_CONFIG.maxMessageLength} characters allowed.`);
        }

        const response = await this.request<SendMessageResponse>(
            `${this.phoneNumberId}/messages`,
            'POST',
            {
                messaging_product: 'whatsapp',
                recipient_type: 'individual',
                to,
                type: 'text',
                text: {
                    preview_url: false,
                    body: text
                },
            }
        );

        return response.messages[0].id;
    }

    /**
     * Şablon mesajı gönderir (24 saat dışında)
     */
    async sendTemplateMessage(
        to: string,
        templateName: string,
        languageCode: string = 'tr',
        components?: unknown[]
    ): Promise<string> {
        const response = await this.request<SendMessageResponse>(
            `${this.phoneNumberId}/messages`,
            'POST',
            {
                messaging_product: 'whatsapp',
                recipient_type: 'individual',
                to,
                type: 'template',
                template: {
                    name: templateName,
                    language: { code: languageCode },
                    components,
                },
            }
        );

        return response.messages[0].id;
    }

    /**
     * Etkileşimli buton mesajı gönderir
     */
    async sendButtonMessage(
        to: string,
        bodyText: string,
        buttons: { id: string; title: string }[]
    ): Promise<string> {
        if (buttons.length > 3) {
            throw new Error('Maximum 3 buttons allowed');
        }

        const response = await this.request<SendMessageResponse>(
            `${this.phoneNumberId}/messages`,
            'POST',
            {
                messaging_product: 'whatsapp',
                recipient_type: 'individual',
                to,
                type: 'interactive',
                interactive: {
                    type: 'button',
                    body: { text: bodyText },
                    action: {
                        buttons: buttons.map((btn) => ({
                            type: 'reply',
                            reply: { id: btn.id, title: btn.title },
                        })),
                    },
                },
            }
        );

        return response.messages[0].id;
    }

    /**
     * Liste mesajı gönderir (max 10 item)
     */
    async sendListMessage(
        to: string,
        headerText: string,
        bodyText: string,
        buttonText: string,
        sections: {
            title: string;
            rows: { id: string; title: string; description?: string }[];
        }[]
    ): Promise<string> {
        const response = await this.request<SendMessageResponse>(
            `${this.phoneNumberId}/messages`,
            'POST',
            {
                messaging_product: 'whatsapp',
                recipient_type: 'individual',
                to,
                type: 'interactive',
                interactive: {
                    type: 'list',
                    header: { type: 'text', text: headerText },
                    body: { text: bodyText },
                    action: {
                        button: buttonText,
                        sections,
                    },
                },
            }
        );

        return response.messages[0].id;
    }

    // ===========================================
    // MESAJ DURUMU
    // ===========================================

    /**
     * Mesajı okundu olarak işaretler
     */
    async markAsRead(messageId: string): Promise<void> {
        await this.request(
            `${this.phoneNumberId}/messages`,
            'POST',
            {
                messaging_product: 'whatsapp',
                status: 'read',
                message_id: messageId,
            }
        );
    }

    // ===========================================
    // MEDİA
    // ===========================================

    /**
     * Media URL'sini alır
     */
    async getMediaUrl(mediaId: string): Promise<string> {
        const response = await this.request<{ url: string }>(`${mediaId}`);
        return response.url;
    }

    /**
     * Media içeriğini indirir
     */
    async downloadMedia(mediaUrl: string): Promise<ArrayBuffer> {
        const response = await fetch(mediaUrl, {
            headers: {
                'Authorization': `Bearer ${this.accessToken}`,
            },
        });

        if (!response.ok) {
            throw new Error('Failed to download media');
        }

        return response.arrayBuffer();
    }
}

// ===========================================
// WEBHOOK DOĞRULAMA
// ===========================================

/**
 * Webhook verify token'ını doğrular
 */
export function verifyWebhookToken(token: string): boolean {
    const expectedToken = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN;

    if (!expectedToken) {
        console.error('WHATSAPP_WEBHOOK_VERIFY_TOKEN is not set');
        return false;
    }

    return token === expectedToken;
}

/**
 * Webhook signature'ını doğrular (güvenlik için)
 */
export async function verifyWebhookSignature(
    payload: string,
    signature: string
): Promise<boolean> {
    const appSecret = process.env.WHATSAPP_APP_SECRET;

    if (!appSecret) {
        console.warn('WHATSAPP_APP_SECRET is not set, skipping signature verification');
        return true; // Development'ta atla
    }

    // HMAC-SHA256 ile doğrulama
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
        'raw',
        encoder.encode(appSecret),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign']
    );

    const signatureBuffer = await crypto.subtle.sign(
        'HMAC',
        key,
        encoder.encode(payload)
    );

    const expectedSignature = 'sha256=' + Array.from(new Uint8Array(signatureBuffer))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');

    return signature === expectedSignature;
}
