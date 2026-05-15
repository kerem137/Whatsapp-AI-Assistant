-- =====================================================================
-- 🚀 WHATSAPP AI ASSISTANT - SUPABASE KURULUM SQL'i
-- =====================================================================
-- Yeni Supabase projesi oluşturduktan sonra bu SQL'i
-- SQL Editor'e yapıştırıp RUN yapın. Tek seferde her şeyi kurar.
-- =====================================================================
-- Tarih: 2026-04-07
-- =====================================================================


-- =====================================================================
-- 1. İŞLETMELER (BUSINESSES) TABLOSU
-- =====================================================================
CREATE TABLE public.businesses (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Temel Bilgiler
    name            VARCHAR(255) NOT NULL,
    owner_name      VARCHAR(255) NOT NULL,
    email           VARCHAR(255) NOT NULL,
    phone           VARCHAR(20)  NOT NULL,

    -- WhatsApp Bağlantısı
    whatsapp_phone_id           VARCHAR(50),
    whatsapp_access_token       TEXT,
    whatsapp_business_account_id VARCHAR(50),
    webhook_verify_token        VARCHAR(100),
    is_whatsapp_connected       BOOLEAN NOT NULL DEFAULT FALSE,
    whatsapp_verified           BOOLEAN NOT NULL DEFAULT FALSE,

    -- İşletme Detayları
    sector          VARCHAR(50)  NOT NULL DEFAULT 'other',
    description     TEXT,
    ai_instructions TEXT,
    working_hours   JSONB,
    address         TEXT,

    -- AI Ayarları
    ai_model        TEXT         NOT NULL DEFAULT 'llama-3.3-70b-versatile',
    ai_temperature  NUMERIC(3,1) NOT NULL DEFAULT 0.7,
    is_bot_active   BOOLEAN      NOT NULL DEFAULT TRUE,

    -- Durum & Abonelik
    is_active               BOOLEAN     NOT NULL DEFAULT TRUE,
    is_onboarding_completed BOOLEAN     NOT NULL DEFAULT FALSE,
    subscription_tier       VARCHAR(20) NOT NULL DEFAULT 'free',
    subscription_expires_at TIMESTAMPTZ,

    -- İstatistikler
    total_messages_received INTEGER NOT NULL DEFAULT 0,
    total_messages_sent     INTEGER NOT NULL DEFAULT 0,
    monthly_message_count   INTEGER NOT NULL DEFAULT 0,

    -- Auth bağlantısı
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

    -- Constraints
    CONSTRAINT businesses_email_unique          UNIQUE (email),
    CONSTRAINT businesses_phone_unique          UNIQUE (phone),
    CONSTRAINT businesses_webhook_token_unique  UNIQUE (webhook_verify_token),
    CONSTRAINT businesses_valid_sector CHECK (
        sector IN ('ecommerce','retail','food','beauty','health','service','education','realestate','other')
    ),
    CONSTRAINT businesses_valid_tier CHECK (
        subscription_tier IN ('free','starter','pro','enterprise')
    )
);

-- Indexes
CREATE INDEX idx_businesses_user_id            ON public.businesses(user_id);
CREATE INDEX idx_businesses_whatsapp_phone_id  ON public.businesses(whatsapp_phone_id);
CREATE INDEX idx_businesses_is_active          ON public.businesses(is_active);


-- =====================================================================
-- 2. KONUŞMALAR (CONVERSATIONS) TABLOSU
-- =====================================================================
CREATE TABLE public.conversations (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id     UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
    customer_phone  VARCHAR(20)  NOT NULL,
    customer_name   VARCHAR(255),
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    last_message_at TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    message_count   INTEGER      NOT NULL DEFAULT 0,
    is_active       BOOLEAN      NOT NULL DEFAULT TRUE,
    is_starred      BOOLEAN      NOT NULL DEFAULT FALSE,
    is_ai_paused    BOOLEAN      NOT NULL DEFAULT FALSE,

    -- Bir müşteri bir işletme için tek konuşma
    CONSTRAINT conversations_business_customer_unique UNIQUE (business_id, customer_phone)
);

-- Indexes
CREATE INDEX idx_conversations_business_id       ON public.conversations(business_id);
CREATE INDEX idx_conversations_business_phone    ON public.conversations(business_id, customer_phone);
CREATE INDEX idx_conversations_last_message_at   ON public.conversations(last_message_at DESC);
CREATE INDEX idx_conversations_is_starred        ON public.conversations(is_starred) WHERE is_starred = TRUE;


-- =====================================================================
-- 3. SSS (FAQS) TABLOSU
-- =====================================================================
CREATE TABLE public.faqs (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    question    TEXT        NOT NULL,
    answer      TEXT        NOT NULL,
    keywords    TEXT[]      NOT NULL DEFAULT '{}',
    category    VARCHAR(50) NOT NULL DEFAULT 'general',
    is_active   BOOLEAN     NOT NULL DEFAULT TRUE,
    usage_count INTEGER     NOT NULL DEFAULT 0,

    CONSTRAINT faqs_valid_category CHECK (
        category IN ('shipping','payment','return','product','pricing','hours','location','appointment','general')
    )
);

-- Indexes
CREATE INDEX idx_faqs_business_id      ON public.faqs(business_id);
CREATE INDEX idx_faqs_is_active        ON public.faqs(is_active) WHERE is_active = TRUE;
CREATE INDEX idx_faqs_keywords         ON public.faqs USING GIN(keywords);
CREATE INDEX idx_faqs_business_usage   ON public.faqs(business_id, usage_count DESC);


-- =====================================================================
-- 4. MESAJLAR (MESSAGES) TABLOSU
-- =====================================================================
CREATE TABLE public.messages (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id         UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
    conversation_id     UUID REFERENCES public.conversations(id) ON DELETE SET NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Gönderen / Alıcı
    sender_phone        VARCHAR(20)  NOT NULL,
    sender_name         VARCHAR(255),
    recipient_phone     VARCHAR(20),
    sender_type         VARCHAR(20)  NOT NULL DEFAULT 'customer',

    -- Mesaj İçeriği
    message_type        VARCHAR(20)  NOT NULL DEFAULT 'text',
    message_text        TEXT,
    content             TEXT,
    media_url           TEXT,
    whatsapp_message_id VARCHAR(100) NOT NULL,

    -- AI İşleme
    ai_response         TEXT,
    ai_confidence       NUMERIC(3,2) DEFAULT 0,
    response_sent_at    TIMESTAMPTZ,

    -- Durum
    status              VARCHAR(20)  NOT NULL DEFAULT 'received',
    requires_human      BOOLEAN      NOT NULL DEFAULT FALSE,
    human_response      TEXT,

    -- Constraints
    CONSTRAINT messages_whatsapp_id_unique UNIQUE (whatsapp_message_id),
    CONSTRAINT messages_valid_type CHECK (
        message_type IN ('text','image','video','audio','document','location','contacts','sticker','unknown')
    ),
    CONSTRAINT messages_valid_status CHECK (
        status IN ('received','processing','responded','escalated','human_responded','failed')
    ),
    CONSTRAINT messages_valid_sender_type CHECK (
        sender_type IN ('customer','ai','admin')
    )
);

-- Indexes
CREATE INDEX idx_messages_business_id          ON public.messages(business_id);
CREATE INDEX idx_messages_conversation_id      ON public.messages(conversation_id);
CREATE INDEX idx_messages_conversation_created ON public.messages(conversation_id, created_at DESC);
CREATE INDEX idx_messages_sender_phone         ON public.messages(sender_phone);
CREATE INDEX idx_messages_created_at           ON public.messages(created_at DESC);
CREATE INDEX idx_messages_status               ON public.messages(status);
CREATE INDEX idx_messages_requires_human       ON public.messages(requires_human) WHERE requires_human = TRUE;


-- =====================================================================
-- 5. OTOMATİK updated_at TRIGGER FONKSİYONU
-- =====================================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger'ları bağla
CREATE TRIGGER trg_businesses_updated_at
    BEFORE UPDATE ON public.businesses
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_faqs_updated_at
    BEFORE UPDATE ON public.faqs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_conversations_updated_at
    BEFORE UPDATE ON public.conversations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- =====================================================================
-- 6. ROW LEVEL SECURITY (RLS)
-- =====================================================================

-- RLS'yi aktifleştir
ALTER TABLE public.businesses    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faqs          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages      ENABLE ROW LEVEL SECURITY;

-- ----- BUSINESSES -----
CREATE POLICY "businesses_select_own" ON public.businesses
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "businesses_insert_own" ON public.businesses
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "businesses_update_own" ON public.businesses
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "businesses_delete_own" ON public.businesses
    FOR DELETE USING (auth.uid() = user_id);

-- ----- CONVERSATIONS -----
CREATE POLICY "conversations_select_own" ON public.conversations
    FOR SELECT USING (
        business_id IN (SELECT id FROM public.businesses WHERE user_id = auth.uid())
    );

CREATE POLICY "conversations_insert_own" ON public.conversations
    FOR INSERT WITH CHECK (
        business_id IN (SELECT id FROM public.businesses WHERE user_id = auth.uid())
    );

CREATE POLICY "conversations_update_own" ON public.conversations
    FOR UPDATE USING (
        business_id IN (SELECT id FROM public.businesses WHERE user_id = auth.uid())
    );

CREATE POLICY "conversations_delete_own" ON public.conversations
    FOR DELETE USING (
        business_id IN (SELECT id FROM public.businesses WHERE user_id = auth.uid())
    );

-- ----- FAQS -----
CREATE POLICY "faqs_select_own" ON public.faqs
    FOR SELECT USING (
        business_id IN (SELECT id FROM public.businesses WHERE user_id = auth.uid())
    );

CREATE POLICY "faqs_insert_own" ON public.faqs
    FOR INSERT WITH CHECK (
        business_id IN (SELECT id FROM public.businesses WHERE user_id = auth.uid())
    );

CREATE POLICY "faqs_update_own" ON public.faqs
    FOR UPDATE USING (
        business_id IN (SELECT id FROM public.businesses WHERE user_id = auth.uid())
    );

CREATE POLICY "faqs_delete_own" ON public.faqs
    FOR DELETE USING (
        business_id IN (SELECT id FROM public.businesses WHERE user_id = auth.uid())
    );

-- ----- MESSAGES -----
CREATE POLICY "messages_select_own" ON public.messages
    FOR SELECT USING (
        business_id IN (SELECT id FROM public.businesses WHERE user_id = auth.uid())
    );

CREATE POLICY "messages_insert_own" ON public.messages
    FOR INSERT WITH CHECK (
        business_id IN (SELECT id FROM public.businesses WHERE user_id = auth.uid())
    );

CREATE POLICY "messages_update_own" ON public.messages
    FOR UPDATE USING (
        business_id IN (SELECT id FROM public.businesses WHERE user_id = auth.uid())
    );


-- =====================================================================
-- 7. SERVICE ROLE BYPASS (Webhook için kritik!)
-- =====================================================================
-- Webhook endpoint'i service_role key kullanır, RLS'yi bypass etmesi lazım
CREATE POLICY "service_bypass_businesses"    ON public.businesses    FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "service_bypass_conversations" ON public.conversations FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "service_bypass_faqs"          ON public.faqs          FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "service_bypass_messages"      ON public.messages      FOR ALL USING (auth.role() = 'service_role');


-- =====================================================================
-- 8. REALTIME (Canlı mesaj güncellemeleri)
-- =====================================================================
BEGIN;
    DROP PUBLICATION IF EXISTS supabase_realtime;
    CREATE PUBLICATION supabase_realtime;
COMMIT;

ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.conversations;


-- =====================================================================
-- ✅ KURULUM TAMAMLANDI!
-- =====================================================================
-- Şimdi .env.local dosyanıza şunları ekleyin:
--   NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
--   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
--   SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...
-- =====================================================================
