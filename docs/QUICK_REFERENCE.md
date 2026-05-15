# Hızlı Başvuru Kılavuzu

Geliştiriciler için hızlı referans.

## Komutlar

```bash
npm run dev          # Geliştirme sunucusu
npx tsc --noEmit     # TypeScript kontrolü
npm run build        # Production build
npm run lint         # Lint kontrolü
```

## Kritik Dosyalar

| Dosya | Açıklama |
|-------|----------|
| src/lib/db/types.ts | Veritabanı tipleri |
| src/lib/db/client.ts | Supabase client |
| src/types/index.ts | Uygulama tipleri |
| src/config/index.ts | Konfigürasyon |
| src/lib/utils/index.ts | Yardımcı fonksiyonlar |

## Yeni API Endpoint

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/db';
import { successResponse, errorResponse } from '@/lib/utils';

export async function GET(request: NextRequest) {
    try {
        const supabase = getSupabaseAdmin();
        const { data, error } = await supabase.from('tablo').select('*');
        
        if (error) {
            return NextResponse.json(errorResponse('ERROR', error.message), { status: 500 });
        }
        
        return NextResponse.json(successResponse(data));
    } catch (error) {
        return NextResponse.json(errorResponse('INTERNAL_ERROR', 'Sunucu hatası'), { status: 500 });
    }
}
```

## Yeni Tablo Ekleme

src/lib/db/types.ts dosyasına:

```typescript
yeni_tablo: {
    Row: { id: string; ... };
    Insert: { id?: string; ... };
    Update: { id?: string; ... };
    Relationships: [];
};
```

## Sık Karşılaşılan Hatalar

### "never" Tipi Hatası
Sebep: Supabase tipleri eksik.
Çözüm: src/lib/db/types.ts dosyasında Relationships array'i ekleyin.

### WhatsApp sendTextMessage
```typescript
// Hatalı kullanım
const result = await whatsapp.sendTextMessage(phone, text);
if (!result.success) { ... }

// Doğru kullanım
try {
    const messageId = await whatsapp.sendTextMessage(phone, text);
} catch (error) {
    // Hata yönetimi
}
```

---

Detaylı bilgi için: ARCHITECTURE.md
