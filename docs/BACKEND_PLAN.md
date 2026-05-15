# Mesaja - Backend Implementation Plan

## Mevcut Durum Analizi

### ✅ Hazır Olan Bileşenler
| Modül | Durum | Notlar |
|-------|-------|--------|
| WhatsApp Client | ✅ Hazır | `src/lib/whatsapp/client.ts` - Meta Cloud API entegrasyonu tam |
| AI Client (OpenAI) | ✅ Hazır | `src/lib/ai/client.ts` - FAQ eşleştirme + AI yanıt üretimi |
| Webhook Handler | ✅ Hazır | `src/app/api/webhook/whatsapp/route.ts` - Mesaj işleme akışı |
| Database Types | ✅ Hazır | `src/lib/db/types.ts` - 4 tablo tanımlı |
| Auth API | ✅ Hazır | Login + Register endpoints |

### ❌ Eksik/Yapılması Gerekenler
1. **Supabase Kurulumu** - Tablolar oluşturulmamış
2. **Frontend-Backend Bağlantısı** - Dashboard gerçek veri çekmiyor
3. **Session Yönetimi** - Middleware ve auth guard yok
4. **CRUD Operasyonları** - FAQs, Messages gerçek DB'den gelmiyor
5. **WhatsApp Bağlantı Akışı** - Settings sayfasında gerçek bağlama yok

---

## PHASE 1: Veritabanı Kurulumu (30 dk)

### 1.1 Supabase SQL Migration
```sql
-- Businesses tablosu
CREATE TABLE businesses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    owner_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    whatsapp_phone_id TEXT,
    whatsapp_verified BOOLEAN DEFAULT FALSE,
    sector TEXT NOT NULL,
    description TEXT,
    working_hours JSONB,
    address TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    subscription_tier TEXT DEFAULT 'free',
    subscription_expires_at TIMESTAMPTZ,
    total_messages_received INTEGER DEFAULT 0,
    total_messages_sent INTEGER DEFAULT 0,
    monthly_message_count INTEGER DEFAULT 0
);

-- FAQs tablosu
CREATE TABLE faqs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    keywords TEXT[] DEFAULT '{}',
    category TEXT DEFAULT 'general',
    is_active BOOLEAN DEFAULT TRUE,
    usage_count INTEGER DEFAULT 0
);

-- Messages tablosu
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    sender_phone TEXT NOT NULL,
    sender_name TEXT,
    message_type TEXT NOT NULL,
    message_text TEXT,
    media_url TEXT,
    whatsapp_message_id TEXT NOT NULL,
    ai_response TEXT,
    ai_confidence DECIMAL(3,2),
    response_sent_at TIMESTAMPTZ,
    status TEXT DEFAULT 'pending',
    requires_human BOOLEAN DEFAULT FALSE,
    human_response TEXT
);

-- Conversations tablosu
CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    customer_phone TEXT NOT NULL,
    customer_name TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    last_message_at TIMESTAMPTZ DEFAULT NOW(),
    message_count INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    is_starred BOOLEAN DEFAULT FALSE,
    UNIQUE(business_id, customer_phone)
);

-- RLS Policies
ALTER TABLE businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;

-- Business: Sadece kendi işletmesini görebilir
CREATE POLICY "Users can view own business" ON businesses
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own business" ON businesses
    FOR UPDATE USING (auth.uid() = user_id);

-- FAQs: İşletme sahibi görebilir
CREATE POLICY "Users can manage own FAQs" ON faqs
    FOR ALL USING (
        business_id IN (SELECT id FROM businesses WHERE user_id = auth.uid())
    );

-- Messages: İşletme sahibi görebilir
CREATE POLICY "Users can view own messages" ON messages
    FOR ALL USING (
        business_id IN (SELECT id FROM businesses WHERE user_id = auth.uid())
    );

-- Conversations: İşletme sahibi görebilir
CREATE POLICY "Users can view own conversations" ON conversations
    FOR ALL USING (
        business_id IN (SELECT id FROM businesses WHERE user_id = auth.uid())
    );

-- Indexes
CREATE INDEX idx_messages_business_id ON messages(business_id);
CREATE INDEX idx_messages_created_at ON messages(created_at DESC);
CREATE INDEX idx_faqs_business_id ON faqs(business_id);
CREATE INDEX idx_conversations_business_id ON conversations(business_id);
```

### 1.2 .env.local Oluşturma
```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# OpenAI
OPENAI_API_KEY=sk-...

# WhatsApp (Sonra doldurulacak)
WHATSAPP_PHONE_NUMBER_ID=
WHATSAPP_ACCESS_TOKEN=
WHATSAPP_WEBHOOK_VERIFY_TOKEN=mesaja_webhook_2024

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## PHASE 2: Auth & Session Yönetimi (45 dk)

### 2.1 Auth Middleware
- `src/middleware.ts` - Route koruması
- Dashboard route'larını koruma altına al
- Session token kontrolü

### 2.2 Auth Context
- `src/contexts/AuthContext.tsx`
- User state yönetimi
- Auto-refresh token
- Logout işlemi

### 2.3 Dashboard Layout Güncelleme
- AuthContext entegrasyonu
- Gerçek kullanıcı bilgisi gösterme
- Logout butonu

---

## PHASE 3: Dashboard - Gerçek Veri Entegrasyonu (1 saat)

### 3.1 Stats API
`GET /api/stats` - Dashboard istatistikleri
- Toplam mesaj sayısı
- AI yanıt oranı
- Bu ayki kullanım
- Aktif konuşma sayısı

### 3.2 Messages Sayfası
- `GET /api/messages` - Mesaj listesi
- `GET /api/conversations` - Konuşma listesi
- `POST /api/messages/reply` - Manuel yanıt gönderme
- Gerçek zamanlı güncelleme (Supabase Realtime)

### 3.3 FAQs Sayfası
- `GET /api/faqs` - FAQ listesi
- `POST /api/faqs` - Yeni FAQ
- `PUT /api/faqs/:id` - Güncelleme
- `DELETE /api/faqs/:id` - Silme

### 3.4 Settings Sayfası
- `GET /api/businesses/me` - İşletme bilgileri
- `PUT /api/businesses/me` - Güncelleme
- WhatsApp bağlantı durumu

---

## PHASE 4: WhatsApp Entegrasyonu (30 dk)

### 4.1 WhatsApp Bağlama Akışı
1. Kullanıcı Meta Developer Console'da uygulama oluşturur
2. Phone Number ID ve Access Token alır
3. Settings sayfasında bu bilgileri girer
4. Webhook URL'yi Meta'ya ekler
5. Verification tamamlanır

### 4.2 Webhook Güvenliği
- Signature doğrulama aktif et
- Rate limiting
- Error logging

---

## PHASE 5: Production Hazırlık (30 dk)

### 5.1 Error Handling
- Global error boundary
- API error responses
- Sentry entegrasyonu (opsiyonel)

### 5.2 Environment Validation
- Startup'ta env kontrolü
- Missing config uyarıları

### 5.3 Deployment
- Vercel deployment
- Environment variables
- Domain yapılandırması

---

## Öncelik Sırası

```
1. PHASE 1.2: .env.local → Hemen yapılmalı (kullanıcı Supabase bilgilerini vermeli)
2. PHASE 1.1: SQL Migration → Supabase Dashboard'da çalıştırılmalı
3. PHASE 2: Auth & Session → Backend çalışması
4. PHASE 3: Dashboard Entegrasyonu → En uzun sürecek kısım
5. PHASE 4: WhatsApp → Meta Developer hesabı gerekli
6. PHASE 5: Production → Deploy öncesi
```

---

## Sana Gereken Bilgiler

Devam edebilmem için şunlara ihtiyacım var:

1. **Supabase Projesi**
   - Proje URL'i (örn: https://xxxxx.supabase.co)
   - Anon Key
   - Service Role Key

2. **OpenAI API Key** (varsa)
   - sk-... ile başlayan key

3. **Meta Developer Hesabı** (WhatsApp için)
   - Bu aşamada opsiyonel, sonra eklenebilir

Bu bilgileri verirsen hemen Phase 1'den başlayabiliriz!
