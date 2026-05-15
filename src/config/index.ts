/**
 * WhatsApp AI Assistant - Configuration
 * Tüm uygulama ayarları merkezi olarak burada tanımlanır
 */

import { env } from '@/lib/env';

// ===========================================
// UYGULAMA AYARLARI
// ===========================================

export const APP_CONFIG = {
    name: 'WhatsApp AI Asistan',
    description: 'Küçük işletmeler için akıllı WhatsApp asistanı',
    version: '1.0.0',

    // URL'ler
    url: env.NEXT_PUBLIC_APP_URL,

    // Varsayılan değerler
    defaultLanguage: 'tr',
    defaultTimezone: 'Europe/Istanbul',
} as const;

// ===========================================
// WHATSAPP AYARLARI
// ===========================================

export const WHATSAPP_CONFIG = {
    // API Endpoints
    apiVersion: 'v18.0',
    baseUrl: 'https://graph.facebook.com',

    // Mesaj limitleri
    maxMessageLength: 4096,

    // Webhook
    webhookPath: '/api/webhook/whatsapp',

    // Zaman aşımları (milisaniye)
    responseTimeout: 30000, // 30 saniye

    // 24 saat kuralı
    sessionWindowHours: 24,
} as const;

// ===========================================
// AI (OPENAI) AYARLARI
// ===========================================

export const AI_CONFIG = {
    // Model seçimi
    model: 'gpt-4o-mini', // Maliyet/performans dengesi için

    // Parametreler
    maxTokens: 500,       // Kısa ve öz cevaplar
    temperature: 0.7,     // Biraz yaratıcılık ama tutarlı

    // Rate limiting
    maxRequestsPerMinute: 60,

    // Fallback mesajı
    fallbackMessage: 'Şu anda size yardımcı olamıyorum. Lütfen daha sonra tekrar deneyin veya doğrudan işletme sahibi ile iletişime geçin.',

    // Sistem prompt şablonu
    systemPromptTemplate: `Sen {business_name} için çalışan yardımcı bir asistansın.
  
İşletme Bilgileri:
- Sektör: {sector}
- Açıklama: {description}
- Çalışma Saatleri: {working_hours}

Sık Sorulan Sorular ve Cevapları:
{faq_list}

Kurallar:
1. Nazik ve profesyonel ol
2. Kısa ve öz cevaplar ver
3. Bilmediğin konularda "İşletme sahibine aktaracağım" de
4. Asla yanlış bilgi verme
5. Türkçe konuş, müşterinin dilini kullan
6. Emoji kullanabilirsin ama abartma`,
} as const;

// ===========================================
// ABONELİK PLANLARI
// ===========================================

export const SUBSCRIPTION_PLANS = {
    free: {
        name: 'Ücretsiz',
        price: 0,
        currency: 'TRY',
        features: {
            monthlyMessages: 100,
            faqLimit: 10,
            analytics: false,
            customBranding: false,
            prioritySupport: false,
        },
    },
    starter: {
        name: 'Başlangıç',
        price: 299,
        currency: 'TRY',
        features: {
            monthlyMessages: 1000,
            faqLimit: 50,
            analytics: true,
            customBranding: false,
            prioritySupport: false,
        },
    },
    pro: {
        name: 'Profesyonel',
        price: 599,
        currency: 'TRY',
        features: {
            monthlyMessages: -1, // Sınırsız
            faqLimit: -1,        // Sınırsız
            analytics: true,
            customBranding: true,
            prioritySupport: true,
        },
    },
    enterprise: {
        name: 'Kurumsal',
        price: -1, // Özel fiyat
        currency: 'TRY',
        features: {
            monthlyMessages: -1,
            faqLimit: -1,
            analytics: true,
            customBranding: true,
            prioritySupport: true,
        },
    },
} as const;

// ===========================================
// SEKTÖR BİLGİLERİ
// ===========================================

export const SECTORS = {
    ecommerce: {
        name: 'E-Ticaret',
        description: 'Trendyol, Hepsiburada, N11 satıcıları',
        icon: 'shopping-cart',
        defaultFAQs: [
            { question: 'Kargom ne zaman gelecek?', category: 'shipping' },
            { question: 'İade nasıl yapılır?', category: 'return' },
            { question: 'Ürün stokta var mı?', category: 'product' },
        ],
    },
    retail: {
        name: 'Perakende',
        description: 'Butik, mağaza, giyim',
        icon: 'store',
        defaultFAQs: [
            { question: 'Fiyatlar nedir?', category: 'pricing' },
            { question: 'Beden değişimi yapılıyor mu?', category: 'return' },
            { question: 'Mağaza nerede?', category: 'location' },
        ],
    },
    food: {
        name: 'Yiyecek & İçecek',
        description: 'Restoran, kafe, pastane',
        icon: 'utensils',
        defaultFAQs: [
            { question: 'Menü nedir?', category: 'product' },
            { question: 'Paket servis var mı?', category: 'general' },
            { question: 'Saat kaça kadar açıksınız?', category: 'hours' },
        ],
    },
    beauty: {
        name: 'Güzellik & Bakım',
        description: 'Kuaför, berber, güzellik salonu',
        icon: 'scissors',
        defaultFAQs: [
            { question: 'Randevu almak istiyorum', category: 'appointment' },
            { question: 'Fiyatlarınız nedir?', category: 'pricing' },
            { question: 'Bugün müsait misiniz?', category: 'appointment' },
        ],
    },
    health: {
        name: 'Sağlık',
        description: 'Klinik, diş hekimi, veteriner',
        icon: 'medical',
        defaultFAQs: [
            { question: 'Randevu almak istiyorum', category: 'appointment' },
            { question: 'Hangi saatler açıksınız?', category: 'hours' },
            { question: 'Muayene ücreti nedir?', category: 'pricing' },
        ],
    },
    service: {
        name: 'Hizmet',
        description: 'Tamirci, temizlik, nakliyat',
        icon: 'wrench',
        defaultFAQs: [
            { question: 'Fiyat bilgisi alabilir miyim?', category: 'pricing' },
            { question: 'Hangi bölgelere hizmet veriyorsunuz?', category: 'location' },
            { question: 'Ne zaman gelebilirsiniz?', category: 'appointment' },
        ],
    },
    education: {
        name: 'Eğitim',
        description: 'Kurs, özel ders, eğitim merkezi',
        icon: 'book',
        defaultFAQs: [
            { question: 'Kurs ücretleri nedir?', category: 'pricing' },
            { question: 'Ders programı nasıl?', category: 'general' },
            { question: 'Kayıt nasıl yapılır?', category: 'general' },
        ],
    },
    realestate: {
        name: 'Emlak',
        description: 'Emlak ofisi, gayrimenkul',
        icon: 'home',
        defaultFAQs: [
            { question: 'Kiralık daire var mı?', category: 'product' },
            { question: 'Fiyat bilgisi alabilir miyim?', category: 'pricing' },
            { question: 'Evi görebilir miyim?', category: 'appointment' },
        ],
    },
    other: {
        name: 'Diğer',
        description: 'Diğer sektörler',
        icon: 'box',
        defaultFAQs: [],
    },
} as const;

// ===========================================
// HATA KODLARI
// ===========================================

export const ERROR_CODES = {
    // Auth hataları
    AUTH_REQUIRED: 'AUTH_REQUIRED',
    AUTH_INVALID: 'AUTH_INVALID',
    AUTH_EXPIRED: 'AUTH_EXPIRED',

    // İşletme hataları
    BUSINESS_NOT_FOUND: 'BUSINESS_NOT_FOUND',
    BUSINESS_INACTIVE: 'BUSINESS_INACTIVE',
    BUSINESS_LIMIT_REACHED: 'BUSINESS_LIMIT_REACHED',

    // WhatsApp hataları
    WHATSAPP_SEND_FAILED: 'WHATSAPP_SEND_FAILED',
    WHATSAPP_INVALID_PHONE: 'WHATSAPP_INVALID_PHONE',
    WHATSAPP_RATE_LIMITED: 'WHATSAPP_RATE_LIMITED',

    // AI hataları
    AI_GENERATION_FAILED: 'AI_GENERATION_FAILED',
    AI_RATE_LIMITED: 'AI_RATE_LIMITED',

    // Genel hatalar
    VALIDATION_ERROR: 'VALIDATION_ERROR',
    INTERNAL_ERROR: 'INTERNAL_ERROR',
    NOT_FOUND: 'NOT_FOUND',
} as const;
