import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/middleware'

export async function middleware(request: NextRequest) {
    // 1. Supabase ve Response oluştur (Cookies kopyalanır)
    const { supabase, response } = createClient(request)

    // 2. Kullanıcı oturumunu yenile/kontrol et
    // DİKKAT: getUser() session'ı yenilerse 'response' nesnesine yeni set-cookie header'ları eklenir.
    const {
        data: { user },
    } = await supabase.auth.getUser()

    // 3. Mevcut path
    const path = request.nextUrl.pathname;

    // 4. Onboarding Kontrolü - YENİ ÖZELLİK
    // Eğer kullanıcı giriş yapmışsa ama kurulumu tamamlamamışsa, sadece /dashboard/onboarding sayfasına izin ver.
    // Ancak /auth/logout vb yerlere erişebilmeli ki çıkış yapabilsin.
    // Şimdilik basit tutalım: Sadece korumalı rota mantığı.

    // KORUMALI ROTA KONTROLÜ
    if (path.startsWith('/dashboard')) {
        if (!user) {
            // Kullanıcı yoksa Login'e yönlendir
            console.log('🔒 Access Denied: Redirecting to login');
            const url = request.nextUrl.clone()
            url.pathname = '/auth/login'
            return NextResponse.redirect(url)
        }
    }

    // 5. AUTH SAYFASI KONTROLÜ
    // Giriş yapmış kullanıcı Login/Register sayfalarına girmemelidir
    if (user && (path.startsWith('/auth/login') || path.startsWith('/auth/register'))) {
        console.log('↩️ Already Logged In: Redirecting to dashboard');
        const url = request.nextUrl.clone()
        url.pathname = '/dashboard'
        return NextResponse.redirect(url)
    }

    // 6. Güncellenmiş response'u döndür
    return response
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - api/webhook (public webhook routes - must be exempted!)
         * - / (Landing page should be public)
         */
        '/((?!_next/static|_next/image|favicon.ico|api/webhook|$).*)',
    ],
}
