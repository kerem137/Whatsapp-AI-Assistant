-- ===========================================
-- Mesaja - Supabase Database Migration
-- ===========================================
-- Bu SQL'i Supabase Dashboard > SQL Editor'da çalıştırın
-- ===========================================

-- =====================================
-- 1. BUSINESSES TABLOSU
-- =====================================
CREATE TABLE IF NOT EXISTS businesses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid (),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    user_id UUID NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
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

-- Unique constraint: Her kullanıcının bir işletmesi olabilir
CREATE UNIQUE INDEX IF NOT EXISTS idx_businesses_user_id ON businesses (user_id);

-- =====================================
-- 2. FAQS TABLOSU
-- =====================================
CREATE TABLE IF NOT EXISTS faqs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    keywords TEXT[] DEFAULT '{}',
    category TEXT DEFAULT 'general',
    is_active BOOLEAN DEFAULT TRUE,
    usage_count INTEGER DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_faqs_business_id ON faqs (business_id);

-- =====================================
-- 3. MESSAGES TABLOSU
-- =====================================
CREATE TABLE IF NOT EXISTS messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid (),
    business_id UUID NOT NULL REFERENCES businesses (id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    sender_phone TEXT NOT NULL,
    sender_name TEXT,
    message_type TEXT NOT NULL DEFAULT 'text',
    message_text TEXT,
    media_url TEXT,
    whatsapp_message_id TEXT NOT NULL,
    ai_response TEXT,
    ai_confidence DECIMAL(3, 2),
    response_sent_at TIMESTAMPTZ,
    status TEXT DEFAULT 'pending',
    requires_human BOOLEAN DEFAULT FALSE,
    human_response TEXT
);

CREATE INDEX IF NOT EXISTS idx_messages_business_id ON messages (business_id);

CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_messages_sender_phone ON messages (sender_phone);

-- =====================================
-- 4. CONVERSATIONS TABLOSU
-- =====================================
CREATE TABLE IF NOT EXISTS conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid (),
    business_id UUID NOT NULL REFERENCES businesses (id) ON DELETE CASCADE,
    customer_phone TEXT NOT NULL,
    customer_name TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    last_message_at TIMESTAMPTZ DEFAULT NOW(),
    message_count INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    is_starred BOOLEAN DEFAULT FALSE,
    UNIQUE (business_id, customer_phone)
);

CREATE INDEX IF NOT EXISTS idx_conversations_business_id ON conversations (business_id);

CREATE INDEX IF NOT EXISTS idx_conversations_last_message ON conversations (last_message_at DESC);

-- =====================================
-- 5. ROW LEVEL SECURITY (RLS)
-- =====================================

-- Businesses RLS
ALTER TABLE businesses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own business" ON businesses FOR
SELECT USING (auth.uid () = user_id);

CREATE POLICY "Users can insert own business" ON businesses FOR
INSERT
WITH
    CHECK (auth.uid () = user_id);

CREATE POLICY "Users can update own business" ON businesses FOR
UPDATE USING (auth.uid () = user_id);

CREATE POLICY "Users can delete own business" ON businesses FOR DELETE USING (auth.uid () = user_id);

-- FAQs RLS
ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own FAQs" ON faqs FOR ALL USING (
    business_id IN (
        SELECT id
        FROM businesses
        WHERE
            user_id = auth.uid ()
    )
);

-- Messages RLS
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own messages" ON messages FOR ALL USING (
    business_id IN (
        SELECT id
        FROM businesses
        WHERE
            user_id = auth.uid ()
    )
);

-- Conversations RLS
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own conversations" ON conversations FOR ALL USING (
    business_id IN (
        SELECT id
        FROM businesses
        WHERE
            user_id = auth.uid ()
    )
);

-- =====================================
-- 6. SERVICE ROLE BYPASS (Webhook için)
-- =====================================
-- Service role key kullanıldığında RLS bypass edilir (zaten varsayılan)
-- Bu, webhook'ların mesaj ekleyebilmesi için gerekli

-- =====================================
-- 7. UPDATED_AT TRİGGER
-- =====================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_businesses_updated_at
    BEFORE UPDATE ON businesses
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_faqs_updated_at
    BEFORE UPDATE ON faqs
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_conversations_updated_at
    BEFORE UPDATE ON conversations
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- =====================================
-- TAMAMLANDI!
-- =====================================
-- 4 tablo oluşturuldu: businesses, faqs, messages, conversations
-- RLS politikaları eklendi
-- Indexler ve trigger'lar oluşturuldu