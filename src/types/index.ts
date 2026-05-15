/**
 * WhatsApp AI Assistant - Type Definitions
 * Bu dosya tüm uygulama genelinde kullanılan tip tanımlarını içerir
 */

// ===========================================
// İŞLETME TİPLERİ
// ===========================================

/**
 * İşletme bilgilerini temsil eder
 */
export interface Business {
    id: string;
    created_at: string;
    updated_at: string;

    // Temel Bilgiler
    name: string;
    owner_name: string;
    email: string;
    phone: string;

    // WhatsApp Bağlantısı
    whatsapp_phone_id: string | null;
    whatsapp_access_token: string | null; // Sadece backend'de kullanılmalı, frontend'e gönderirken dikkat!
    whatsapp_business_account_id: string | null;
    is_whatsapp_connected: boolean;
    whatsapp_verified: boolean;

    // İşletme Detayları
    sector: BusinessSector;
    description: string | null;
    ai_instructions: string | null;
    working_hours: WorkingHours | null;
    address: string | null;

    // Durum
    is_active: boolean;
    subscription_tier: SubscriptionTier;
    subscription_expires_at: string | null;

    // Kullanım İstatistikleri
    total_messages_received: number;
    total_messages_sent: number;
    monthly_message_count: number;
    ai_temperature?: number;
    is_bot_active?: boolean;
    is_onboarding_completed?: boolean;
}

/**
 * İşletme sektörleri
 */
export type BusinessSector =
    | 'ecommerce'      // E-ticaret (Trendyol, Hepsiburada satıcıları)
    | 'retail'         // Perakende (Butik, mağaza)
    | 'food'           // Yiyecek (Restoran, kafe, pastane)
    | 'beauty'         // Güzellik (Kuaför, berber, güzellik salonu)
    | 'health'         // Sağlık (Klinik, diş hekimi, veteriner)
    | 'service'        // Hizmet (Tamirci, temizlik, nakliyat)
    | 'education'      // Eğitim (Kurs, özel ders)
    | 'realestate'     // Emlak
    | 'other';         // Diğer

/**
 * Çalışma saatleri
 */
export interface WorkingHours {
    monday: DayHours | null;
    tuesday: DayHours | null;
    wednesday: DayHours | null;
    thursday: DayHours | null;
    friday: DayHours | null;
    saturday: DayHours | null;
    sunday: DayHours | null;
}

export interface DayHours {
    open: string;  // "09:00"
    close: string; // "18:00"
    is_closed: boolean;
}

/**
 * Abonelik seviyeleri
 */
export type SubscriptionTier = 'free' | 'starter' | 'pro' | 'enterprise';

// ===========================================
// SSS (SIKÇA SORULAN SORULAR) TİPLERİ
// ===========================================

/**
 * Sık sorulan soru ve cevabı
 */
export interface FAQ {
    id: string;
    business_id: string;
    created_at: string;
    updated_at: string;

    question: string;       // "Kargo ne zaman gelir?"
    answer: string;         // "Siparişler 2-3 iş günü içinde ulaşır."
    keywords: string[];     // ["kargo", "teslimat", "gönderim"]
    category: string;       // FAQCategory değerleri kullanılabilir ama string olarak saklanır
    is_active: boolean;
    usage_count: number;    // Kaç kez kullanıldı
}

export type FAQCategory =
    | 'shipping'    // Kargo & Teslimat
    | 'payment'     // Ödeme
    | 'return'      // İade & Değişim
    | 'product'     // Ürün bilgisi
    | 'pricing'     // Fiyat
    | 'hours'       // Çalışma saatleri
    | 'location'    // Konum & Adres
    | 'appointment' // Randevu
    | 'general';    // Genel

// ===========================================
// WHATSAPP MESAJ TİPLERİ
// ===========================================

/**
 * Gelen WhatsApp mesajı
 */
export interface IncomingMessage {
    id: string;
    business_id: string;
    received_at: string;

    // Gönderen bilgileri
    sender_phone: string;
    sender_name: string | null;

    // Mesaj içeriği
    message_type: WhatsAppMessageType;
    text: string | null;
    media_url: string | null;

    // AI İşleme
    ai_response: string | null;
    ai_confidence: number | null;     // 0-1 arası
    response_sent_at: string | null;

    // Durum
    status: MessageStatus;
    requires_human: boolean;          // İnsan müdahalesi gerekiyor mu?
    human_response: string | null;    // Manuel cevap
    sender_type?: 'customer' | 'ai' | 'admin';
}

export interface Conversation {
    id: string;
    business_id: string;
    customer_phone: string;
    customer_name: string | null;
    created_at: string;
    updated_at: string;
    last_message_at: string;
    message_count: number;
    is_active: boolean;
    is_starred: boolean;
    is_ai_paused: boolean;
}

export type WhatsAppMessageType =
    | 'text'
    | 'image'
    | 'video'
    | 'audio'
    | 'document'
    | 'location'
    | 'contacts'
    | 'sticker'
    | 'unknown';

export type MessageStatus =
    | 'received'        // Alındı
    | 'processing'      // İşleniyor
    | 'responded'       // AI cevap verdi
    | 'escalated'       // İşletme sahibine aktarıldı
    | 'human_responded' // İşletme sahibi cevap verdi
    | 'failed';         // Cevap gönderilemedi

// ===========================================
// API YANIT TİPLERİ
// ===========================================

/**
 * Standart API yanıtı
 */
export interface ApiResponse<T = unknown> {
    success: boolean;
    data?: T;
    error?: {
        code: string;
        message: string;
        details?: unknown;
    };
    meta: {
        timestamp: string;
        request_id: string;
        [key: string]: unknown;
    };
}

/**
 * Sayfalama için
 */
export interface PaginatedResponse<T> extends ApiResponse<T[]> {
    pagination: {
        total: number;
        page: number;
        limit: number;
        total_pages: number;
    };
}

// ===========================================
// WHATSAPP CLOUD API TİPLERİ
// ===========================================

/**
 * WhatsApp Webhook payload (gelen mesaj)
 */
export interface WhatsAppWebhookPayload {
    object: 'whatsapp_business_account';
    entry: WhatsAppWebhookEntry[];
}

export interface WhatsAppWebhookEntry {
    id: string;
    changes: WhatsAppWebhookChange[];
}

export interface WhatsAppWebhookChange {
    value: {
        messaging_product: 'whatsapp';
        metadata: {
            display_phone_number: string;
            phone_number_id: string;
        };
        contacts?: {
            profile: { name: string };
            wa_id: string;
        }[];
        messages?: WhatsAppIncomingMessage[];
        statuses?: WhatsAppMessageStatus[];
    };
    field: string;
}

export interface WhatsAppIncomingMessage {
    from: string;
    id: string;
    timestamp: string;
    type: WhatsAppMessageType;
    text?: { body: string };
    image?: { id: string; mime_type: string; sha256: string };
    audio?: { id: string; mime_type: string };
    video?: { id: string; mime_type: string };
    document?: { id: string; filename: string; mime_type: string };
    location?: { latitude: number; longitude: number };
}

export interface WhatsAppMessageStatus {
    id: string;
    status: 'sent' | 'delivered' | 'read' | 'failed';
    timestamp: string;
    recipient_id: string;
}

// ===========================================
// DASHBOARD / UI TİPLERİ
// ===========================================

/**
 * Dashboard istatistikleri
 */
export interface DashboardStats {
    today_messages: number;
    week_messages: number;
    month_messages: number;
    ai_response_rate: number;        // % kaçına AI cevap verdi
    average_response_time: number;   // saniye cinsinden
    escalation_rate: number;         // % kaçı insana aktarıldı
}

/**
 * Son konuşmalar listesi
 */
export interface ConversationSummary {
    sender_phone: string;
    sender_name: string | null;
    last_message: string;
    last_message_at: string;
    unread_count: number;
    requires_attention: boolean;
}
