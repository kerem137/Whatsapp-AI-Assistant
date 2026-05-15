# WhatsApp AI Assistant - Mimari Dokümantasyonu

Bu belge, projenin teknik mimarisini ve geliştirme standartlarını tanımlar.

## İçindekiler

1. [Genel Bakış](#genel-bakış)
2. [Teknoloji Yığını](#teknoloji-yığını)
3. [Dizin Yapısı](#dizin-yapısı)
4. [Tip Sistemi](#tip-sistemi)
5. [Veritabanı Katmanı](#veritabanı-katmanı)
6. [API Standartları](#api-standartları)
7. [Entegrasyonlar](#entegrasyonlar)
8. [Hata Yönetimi](#hata-yönetimi)
9. [Geliştirme Kuralları](#geliştirme-kuralları)

---

## Genel Bakış

Bu proje, küçük ve orta ölçekli işletmelerin WhatsApp üzerinden gelen müşteri mesajlarını yapay zeka destekli olarak otomatik yanıtlamasını sağlayan bir SaaS platformudur.

### Temel Akış

```
Müşteri -> WhatsApp -> Meta Webhook -> Uygulama -> AI Engine -> WhatsApp -> Müşteri
```

### Temel Özellikler

- WhatsApp Business API entegrasyonu
- OpenAI ile akıllı yanıt üretimi
- SSS (Sık Sorulan Sorular) yönetimi
- İşletme dashboard paneli
- Mesaj istatistikleri ve raporlama

---

## Teknoloji Yığını

| Katman | Teknoloji | Versiyon | Açıklama |
|--------|-----------|----------|----------|
| Frontend | Next.js | 14.x | App Router |
| Backend | Next.js API Routes | - | /app/api altında |
| Veritabanı | Supabase (PostgreSQL) | - | Hosted PostgreSQL |
| AI | OpenAI | GPT-4o-mini | Yanıt üretimi |
| Mesajlaşma | WhatsApp Cloud API | v18.0 | Meta Business API |
| Stil | Tailwind CSS | 3.x | Utility-first CSS |
| Dil | TypeScript | 5.x | Strict mode aktif |

---

## Dizin Yapısı

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API Endpoint'leri
│   │   ├── auth/         # Kimlik doğrulama
│   │   ├── businesses/   # İşletme CRUD
│   │   ├── conversations/# Konuşmalar
│   │   ├── faqs/         # SSS yönetimi
│   │   ├── messages/     # Mesaj işlemleri
│   │   ├── stats/        # İstatistikler
│   │   └── webhook/      # WhatsApp webhook
│   ├── auth/             # Auth sayfaları
│   ├── dashboard/        # Dashboard sayfaları
│   └── page.tsx          # Ana sayfa
│
├── components/            # React bileşenleri
│
├── config/               # Uygulama konfigürasyonu
│   └── index.ts         # Merkezi config
│
├── lib/                  # Core kütüphaneler
│   ├── ai/              # OpenAI entegrasyonu
│   ├── db/              # Veritabanı katmanı
│   ├── utils/           # Yardımcı fonksiyonlar
│   └── whatsapp/        # WhatsApp API
│
└── types/               # Global tip tanımları
```

---

## Tip Sistemi

### İki Ayrı Tip Seti

Projede iki farklı tip tanım seti bulunmaktadır:

1. **src/types/index.ts** - Uygulama genelinde kullanılan tipler
2. **src/lib/db/types.ts** - Supabase veritabanı tipleri

### Supabase Tip Tanımları

Supabase SDK v2+ için her tablo tanımında aşağıdaki alanlar zorunludur:

```typescript
tableName: {
    Row: { ... };      // Veritabanından okunan satır
    Insert: { ... };   // Yeni kayıt ekleme
    Update: { ... };   // Kayıt güncelleme
    Relationships: []; // Tablo ilişkileri (boş olabilir)
};
```

### Helper Tipler

```typescript
import { Tables, TablesInsert, TablesUpdate } from '@/lib/db/types';

type Business = Tables<'businesses'>;
type NewBusiness = TablesInsert<'businesses'>;
type BusinessPatch = TablesUpdate<'businesses'>;
```

---

## Veritabanı Katmanı

### Client Kullanımı

```typescript
// API route içinde
import { getSupabaseAdmin } from '@/lib/db';

export async function GET() {
    const supabase = getSupabaseAdmin();
    
    const { data, error } = await supabase
        .from('businesses')
        .select('*')
        .eq('id', businessId);
}
```

### İki Farklı Client

- **getSupabaseClient()**: Frontend için, RLS aktif
- **getSupabaseAdmin()**: Backend için, RLS bypass

---

## API Standartları

### Yanıt Formatı

Tüm API endpoint'leri standart yanıt formatı kullanır:

```typescript
import { successResponse, errorResponse } from '@/lib/utils';

// Başarılı yanıt
return NextResponse.json(successResponse(data));

// Hata yanıtı
return NextResponse.json(
    errorResponse('ERROR_CODE', 'Hata mesajı'),
    { status: 400 }
);
```

### Standart API Route Yapısı

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/db';
import { successResponse, errorResponse } from '@/lib/utils';

export async function GET(request: NextRequest) {
    try {
        const supabase = getSupabaseAdmin();
        const { data, error } = await supabase.from('table').select('*');
        
        if (error) {
            return NextResponse.json(
                errorResponse('FETCH_ERROR', 'Veri getirilemedi'),
                { status: 500 }
            );
        }
        
        return NextResponse.json(successResponse(data));
    } catch (error) {
        console.error('API Error:', error);
        return NextResponse.json(
            errorResponse('INTERNAL_ERROR', 'Sunucu hatası'),
            { status: 500 }
        );
    }
}
```

---

## Entegrasyonlar

### WhatsApp Cloud API

```typescript
import { getWhatsAppClient } from '@/lib/whatsapp';

const whatsapp = getWhatsAppClient();

try {
    const messageId = await whatsapp.sendTextMessage(phone, text);
} catch (error) {
    // Hata durumu
}
```

`sendTextMessage` fonksiyonu başarılı durumda string (messageId) döner, hata durumunda exception fırlatır.

### OpenAI

```typescript
import { generateAIResponse } from '@/lib/ai';

const result = await generateAIResponse(
    messageText,
    businessInfo,
    faqs
);
```

---

## Hata Yönetimi

### TypeScript "never" Hatası

```
error TS2345: Argument of type 'X' is not assignable to parameter of type 'never'
```

Bu hata, Supabase tip tanımlarında `Relationships` array'inin eksik olduğunu gösterir.

Çözüm: `src/lib/db/types.ts` dosyasında ilgili tabloya `Relationships: []` ekleyin.

### Fonksiyon Dönüş Tipi Hataları

Bir fonksiyonun dönüş tipini yanlış kullandığınızda bu hata oluşur. Fonksiyonun gerçek dönüş tipini kontrol edip kullanım yerini güncelleyin.

---

## Geliştirme Kuralları

### Yeni Tablo Ekleme

1. `src/lib/db/schema.sql` dosyasına SQL tanımını ekleyin
2. `src/lib/db/types.ts` dosyasına tip tanımını ekleyin
3. Gerekirse `src/types/index.ts` dosyasına uygulama tipini ekleyin
4. TypeScript kontrolü yapın: `npx tsc --noEmit`

### Yeni API Endpoint Ekleme

1. `src/app/api/[resource]/route.ts` dosyası oluşturun
2. Standart yanıt formatını kullanın
3. Tüm hataları try-catch ile yakalayın
4. Anlamlı log mesajları ekleyin

### Kod Stili

- Her dosyanın başında açıklayıcı yorum bloğu
- Fonksiyonlarda JSDoc kullanımı
- TypeScript strict mode uyumu

### Kontrol Komutları

```bash
npx tsc --noEmit    # Tip kontrolü
npm run build       # Production build
npm run lint        # Lint kontrolü
```

---

## Environment Variables

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
WHATSAPP_PHONE_NUMBER_ID=
WHATSAPP_ACCESS_TOKEN=
WHATSAPP_WEBHOOK_VERIFY_TOKEN=
WHATSAPP_APP_SECRET=
OPENAI_API_KEY=
NEXT_PUBLIC_APP_URL=
```

---

Son güncelleme: 2025-12-29

---

## 10. Backend Optimizasyonları ve Güvenlik (2026 Güncellemesi)

Projenin staj ve kurumsal kullanıma uygunluğunu artırmak amacıyla çeşitli güvenlik, hız ve mimari stabilite prensipleri uygulanmıştır:

### 10.1. Veri Doğrulama (Zod Integration)
Tüm API endpoint'lerine (Businesses, FAQs, Messages, Auth) **Zod** schema validasyonu eklenmiştir. Parametreler, tipler ve yapısal bütünlük, veritabanına ulaşmadan önce `handleZodError` middleware'i ile yakalanıp işlenir. 

### 10.2. Strict TypeScript & Supabase Senkronizasyonu
Backend kodu baştan sona taranarak tüm `as any` tabirleri temizlenmiş ve Supabase tarafından türetilen `TablesInsert` / `TablesUpdate` türlerine dönüştürülmüştür.

### 10.3. Runtime Environment Doğrulaması (Env Validation)
`src/lib/env.ts` dosyası üzerinden tüm ortam değişkenleri (`NEXT_PUBLIC_APP_URL`, `GROQ_API_KEY`, vb.) sistem başlangıcında kontrol edilir. Eksik bir tanım varsa uygulama kontrollü hata (graceful failure) verir.

### 10.4. Webhook Rate Limiting
Spam isteklerini engellemek için `src/app/api/webhook/route.ts` üzerinde In-Memory Rate Limiting devreye alınmıştır. Arayüz istekleri telefon numarası bazında (örneğin 1 dk içinde 15 istek limitiyle) kısıtlanmıştır.

### 10.5. Unit Testing (Birim Testleri)
Tüm yardımcı güvenlik ve iş mantığı fonksiyonları (`src/lib/utils/index.ts`) **Vitest** ile test kapsamına alınmıştır. `npx vitest run` kullanılarak 15 test senaryosunun doğruluğu garanti edilmiştir.
