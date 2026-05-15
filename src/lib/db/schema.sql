-- =====================================================================
-- WhatsApp AI Assistant - Database Schema Reference
-- =====================================================================
-- Bu dosya projedeki veritabanı yapısının referans kopyasıdır.
-- Gerçek kurulum için: /supabase_setup.sql dosyasını kullanın.
-- =====================================================================

-- 1. BUSINESSES
CREATE TABLE public.businesses (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    name            VARCHAR(255) NOT NULL,
    owner_name      VARCHAR(255) NOT NULL,
    email           VARCHAR(255) NOT NULL UNIQUE,
    phone           VARCHAR(20)  NOT NULL UNIQUE,
    whatsapp_phone_id           VARCHAR(50),
    whatsapp_access_token       TEXT,
    whatsapp_business_account_id VARCHAR(50),
    webhook_verify_token        VARCHAR(100) UNIQUE,
    is_whatsapp_connected       BOOLEAN NOT NULL DEFAULT FALSE,
    whatsapp_verified           BOOLEAN NOT NULL DEFAULT FALSE,
    sector          VARCHAR(50)  NOT NULL DEFAULT 'other',
    description     TEXT,
    ai_instructions TEXT,
    working_hours   JSONB,
    address         TEXT,
    ai_model        TEXT         NOT NULL DEFAULT 'llama-3.3-70b-versatile',
    ai_temperature  NUMERIC(3,1) NOT NULL DEFAULT 0.7,
    is_bot_active   BOOLEAN      NOT NULL DEFAULT TRUE,
    is_active               BOOLEAN     NOT NULL DEFAULT TRUE,
    is_onboarding_completed BOOLEAN     NOT NULL DEFAULT FALSE,
    subscription_tier       VARCHAR(20) NOT NULL DEFAULT 'free',
    subscription_expires_at TIMESTAMPTZ,
    total_messages_received INTEGER NOT NULL DEFAULT 0,
    total_messages_sent     INTEGER NOT NULL DEFAULT 0,
    monthly_message_count   INTEGER NOT NULL DEFAULT 0,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE
);

-- 2. CONVERSATIONS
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
    CONSTRAINT conversations_business_customer_unique UNIQUE (business_id, customer_phone)
);

-- 3. FAQS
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
    usage_count INTEGER     NOT NULL DEFAULT 0
);

-- 4. MESSAGES
CREATE TABLE public.messages (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id         UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
    conversation_id     UUID REFERENCES public.conversations(id) ON DELETE SET NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    sender_phone        VARCHAR(20)  NOT NULL,
    sender_name         VARCHAR(255),
    recipient_phone     VARCHAR(20),
    sender_type         VARCHAR(20)  NOT NULL DEFAULT 'customer',
    message_type        VARCHAR(20)  NOT NULL DEFAULT 'text',
    message_text        TEXT,
    content             TEXT,
    media_url           TEXT,
    whatsapp_message_id VARCHAR(100) NOT NULL UNIQUE,
    ai_response         TEXT,
    ai_confidence       NUMERIC(3,2) DEFAULT 0,
    response_sent_at    TIMESTAMPTZ,
    status              VARCHAR(20)  NOT NULL DEFAULT 'received',
    requires_human      BOOLEAN      NOT NULL DEFAULT FALSE,
    human_response      TEXT
);