<div align="center">

# 🤖 WhatsApp AI Assistant

**Türkiye'nin ilk AI destekli WhatsApp müşteri hizmetleri platformu.**

E-ticaret satıcıları ve küçük işletmeler için tasarlanmış, 7/24 otomatik müşteri yanıt sistemi.

[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?logo=supabase)](https://supabase.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.x-06B6D4?logo=tailwind-css)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

</div>

---

## 📌 Proje Hakkında

WhatsApp AI Assistant, küçük ve orta ölçekli işletmelerin WhatsApp üzerinden gelen müşteri mesajlarını **yapay zeka destekli olarak otomatik yanıtlamasını** sağlayan bir SaaS platformudur.

### Temel Akış

```
Müşteri → WhatsApp → Meta Webhook → Uygulama → AI Engine → WhatsApp → Müşteri
```

### ✨ Özellikler

| Özellik | Açıklama |
|---------|----------|
| 🤖 **AI Otomatik Yanıt** | Groq (Llama 3) destekli akıllı müşteri yanıtlama |
| 📋 **SSS Yönetimi** | Özelleştirilebilir sık sorulan sorular veritabanı |
| 🇹🇷 **Türkçe NLP** | Türkçe karakter normalizasyonu ve anahtar kelime eşleştirme |
| 📊 **Dashboard** | Gerçek zamanlı mesaj takibi, analitik ve raporlama |
| 💬 **Canlı Sohbet** | WhatsApp konuşmalarını dashboard üzerinden yönetme |
| 🔐 **Auth & RLS** | Supabase Auth + Row Level Security ile güvenli erişim |
| ⚡ **Webhook** | Rate limiting ve signature doğrulama ile güvenli webhook |
| 🧪 **Test Altyapısı** | Vitest ile birim test desteği |

---

## 🛠️ Teknoloji Yığını

| Katman | Teknoloji | Açıklama |
|--------|-----------|----------|
| **Frontend** | Next.js 14 (App Router) | React tabanlı full-stack framework |
| **Stil** | Tailwind CSS 3.x | Utility-first CSS framework |
| **Backend** | Next.js API Routes | `/app/api` altında RESTful endpoint'ler |
| **Veritabanı** | Supabase (PostgreSQL) | Hosted PostgreSQL + Realtime + Auth |
| **AI** | Groq (Llama 3.3 70B) | Hızlı ve ekonomik AI yanıt üretimi |
| **Mesajlaşma** | WhatsApp Cloud API | Meta Business API entegrasyonu |
| **Dil** | TypeScript 5.x | Strict mode + Zod validasyonu |
| **Test** | Vitest | Birim test framework'ü |

---

## 🚀 Hızlı Başlangıç

### Gereksinimler

- **Node.js** 18 veya üzeri
- **npm** veya **pnpm**
- [Supabase](https://supabase.com) hesabı
- [Groq](https://console.groq.com) API anahtarı
- [Meta Developer](https://developers.facebook.com) hesabı (WhatsApp API için)

### Kurulum

```bash
# 1. Repoyu klonla
git clone https://github.com/your-username/whatsapp-ai-assistant.git
cd whatsapp-ai-assistant

# 2. Bağımlılıkları yükle
npm install

# 3. Ortam değişkenlerini ayarla
cp .env.example .env.local
# .env.local dosyasını düzenleyip kendi anahtarlarınızı girin

# 4. Supabase veritabanını kur
# Supabase SQL Editor'de docs/database/setup.sql dosyasını çalıştırın

# 5. Development server'ı başlat
npm run dev
```

Tarayıcıda [http://localhost:3000](http://localhost:3000) adresini açın.

---

## 📁 Proje Yapısı

```
whatsapp-ai-assistant/
├── docs/                          # Teknik dökümanlar
│   ├── ARCHITECTURE.md            # Mimari dokümantasyonu
│   ├── BACKEND_PLAN.md            # Backend implementasyon planı
│   ├── FIX_REPORT.md              # Sorun çözüm raporu
│   ├── QUICK_REFERENCE.md         # Hızlı başvuru kılavuzu
│   └── database/                  # Veritabanı şemaları
│       ├── setup.sql              # Ana kurulum SQL'i
│       └── migration.sql          # Migration dosyası
│
├── tests/                         # Test dosyaları
│   └── lib/
│       └── utils.test.ts          # Utility fonksiyonları testleri
│
├── src/
│   ├── app/                       # Next.js App Router
│   │   ├── api/                   # API Endpoint'leri
│   │   │   ├── auth/              # Kimlik doğrulama
│   │   │   ├── businesses/        # İşletme CRUD
│   │   │   ├── chat/              # Sohbet işlemleri
│   │   │   ├── conversations/     # Konuşma yönetimi
│   │   │   ├── faqs/              # SSS yönetimi
│   │   │   ├── health/            # Sağlık kontrolü
│   │   │   ├── messages/          # Mesaj işlemleri
│   │   │   ├── onboarding/        # İlk kurulum
│   │   │   ├── send-message/      # Mesaj gönderme
│   │   │   ├── stats/             # İstatistikler
│   │   │   └── webhook/           # WhatsApp webhook
│   │   ├── auth/                  # Auth sayfaları (login, register, vb.)
│   │   ├── dashboard/             # Dashboard sayfaları
│   │   ├── globals.css            # Global stiller
│   │   ├── layout.tsx             # Root layout
│   │   └── page.tsx               # Landing page
│   │
│   ├── components/                # React bileşenleri
│   │   ├── dashboard/             # Dashboard bileşenleri
│   │   └── ui/                    # Genel UI bileşenleri
│   │
│   ├── config/                    # Uygulama yapılandırması
│   │   └── index.ts               # Merkezi config
│   │
│   ├── contexts/                  # React Context'ler
│   │   └── AuthContext.tsx        # Auth state yönetimi
│   │
│   ├── lib/                       # Core kütüphaneler
│   │   ├── ai.ts                  # AI yanıt üretimi (Groq)
│   │   ├── db/                    # Veritabanı katmanı
│   │   │   ├── client.ts          # Supabase client
│   │   │   ├── types.ts           # Veritabanı tipleri
│   │   │   └── schema.sql         # Şema referansı
│   │   ├── env.ts                 # Environment doğrulama
│   │   ├── prompts.ts             # AI prompt şablonları
│   │   ├── supabase/              # Supabase SSR helpers
│   │   ├── utils/                 # Yardımcı fonksiyonlar
│   │   ├── utils.ts               # Genel utility'ler
│   │   ├── validation.ts          # Zod validasyon şemaları
│   │   └── whatsapp/              # WhatsApp API client
│   │
│   ├── types/                     # Global TypeScript tipleri
│   │   └── index.ts
│   │
│   └── middleware.ts              # Next.js middleware (auth guard)
│
├── .env.example                   # Ortam değişkenleri şablonu
├── .eslintrc.json                 # ESLint yapılandırması
├── .gitignore                     # Git ignore kuralları
├── LICENSE                        # MIT lisansı
├── README.md                      # Bu dosya
├── next.config.mjs                # Next.js yapılandırması
├── package.json                   # Bağımlılıklar & scriptler
├── postcss.config.mjs             # PostCSS yapılandırması
├── tailwind.config.ts             # Tailwind CSS yapılandırması
├── tsconfig.json                  # TypeScript yapılandırması
└── vitest.config.ts               # Vitest test yapılandırması
```

---

## 🔌 API Endpoints

| Endpoint | Method | Açıklama |
|----------|--------|----------|
| `/api/auth/register` | POST | Kullanıcı kaydı |
| `/api/auth/login` | POST | Kullanıcı girişi |
| `/api/businesses` | GET, POST, PUT | İşletme CRUD |
| `/api/faqs` | GET, POST, PUT, DELETE | SSS yönetimi |
| `/api/messages` | GET, POST | Mesaj listeleme ve gönderme |
| `/api/send-message` | POST | WhatsApp mesajı gönderme |
| `/api/conversations` | GET, PUT | Konuşma yönetimi |
| `/api/chat/conversations` | GET | Sohbet konuşmaları |
| `/api/stats` | GET | Dashboard istatistikleri |
| `/api/webhook` | GET, POST | WhatsApp webhook handler |
| `/api/health` | GET | Sağlık kontrolü |
| `/api/onboarding` | POST | İlk kurulum |

---

## 🎨 Sayfalar

| Sayfa | Yol | Açıklama |
|-------|-----|----------|
| Landing | `/` | Ana tanıtım sayfası |
| Giriş | `/auth/login` | Kullanıcı girişi |
| Kayıt | `/auth/register` | Yeni hesap oluşturma |
| Şifre Sıfırlama | `/auth/forgot-password` | Şifre yenileme |
| Dashboard | `/dashboard` | Ana kontrol paneli |
| Mesajlar | `/dashboard/messages` | Mesaj yönetimi |
| Sohbet | `/dashboard/chat` | Canlı sohbet arayüzü |
| SSS | `/dashboard/faqs` | SSS yönetimi |
| Ayarlar | `/dashboard/settings` | İşletme ayarları |
| Onboarding | `/dashboard/onboarding` | İlk kurulum sihirbazı |

---

## ⚙️ Ortam Değişkenleri

`.env.example` dosyasını `.env.local` olarak kopyalayıp aşağıdaki değerleri doldurun:

| Değişken | Zorunlu | Açıklama |
|----------|---------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | Supabase proje URL'i |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | Supabase anon (public) anahtarı |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | Supabase service role anahtarı |
| `WHATSAPP_ACCESS_TOKEN` | ✅ | Meta WhatsApp API erişim tokenı |
| `WHATSAPP_PHONE_ID` | ✅ | WhatsApp Phone Number ID |
| `WEBHOOK_VERIFY_TOKEN` | ✅ | Webhook doğrulama tokenı |
| `GROQ_API_KEY` | ✅ | Groq API anahtarı |
| `GEMINI_API_KEY` | ❌ | Google Gemini API (opsiyonel) |
| `NEXT_PUBLIC_APP_URL` | ✅ | Uygulama URL'i |

---

## 🗄️ Veritabanı Kurulumu

1. [Supabase](https://supabase.com) üzerinde yeni bir proje oluşturun
2. SQL Editor'ü açın
3. `docs/database/setup.sql` dosyasının içeriğini yapıştırıp çalıştırın
4. Proje URL, Anon Key ve Service Role Key değerlerini `.env.local`'a ekleyin

### Tablolar

| Tablo | Açıklama |
|-------|----------|
| `businesses` | İşletme bilgileri, WhatsApp bağlantısı, AI ayarları |
| `conversations` | Müşteri konuşmaları |
| `messages` | Gelen/giden mesajlar ve AI yanıtları |
| `faqs` | Sık sorulan sorular ve anahtar kelimeler |

---

## 🔧 WhatsApp Kurulumu

1. [Meta Business Suite](https://business.facebook.com) hesabı oluşturun
2. [Meta Developer Console](https://developers.facebook.com) üzerinden uygulama oluşturun
3. WhatsApp Business API'yi aktifleştirin
4. Webhook URL'ini ayarlayın: `https://your-domain.com/api/webhook`
5. **Phone Number ID** ve **Access Token** değerlerini `.env.local`'a ekleyin
6. Webhook verify token'ınızı Meta Developer Console'a girin

---

## 🧪 Test

```bash
# Tüm testleri çalıştır
npx vitest run

# Watch modunda testleri çalıştır
npx vitest

# Coverage raporu oluştur
npx vitest run --coverage
```

---

## 📦 Scriptler

| Script | Komut | Açıklama |
|--------|-------|----------|
| Dev Server | `npm run dev` | Geliştirme sunucusunu başlat |
| Build | `npm run build` | Production build oluştur |
| Start | `npm run start` | Production sunucusunu başlat |
| Lint | `npm run lint` | ESLint kontrolü |
| Type Check | `npx tsc --noEmit` | TypeScript tip kontrolü |

---

## 💰 Fiyatlandırma Planları

| Plan | Fiyat | Mesaj/Ay | SSS Limiti |
|------|-------|----------|------------|
| 🆓 Ücretsiz | ₺0 | 100 | 10 |
| 🚀 Başlangıç | ₺299 | 1.000 | Sınırsız |
| ⭐ Profesyonel | ₺599 | Sınırsız | Sınırsız |

---

## 🤝 Katkıda Bulunma

1. Bu repoyu fork edin
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Değişikliklerinizi commit edin (`git commit -m 'feat: add amazing feature'`)
4. Branch'inizi push edin (`git push origin feature/amazing-feature`)
5. Pull Request açın

Büyük değişiklikler için önce bir **issue** açın.

---

## 📄 Lisans

Bu proje [MIT Lisansı](./LICENSE) altında lisanslanmıştır.

---

<div align="center">

**Geliştirici**: WhatsApp AI Team · **Sürüm**: 0.1.0

</div>
