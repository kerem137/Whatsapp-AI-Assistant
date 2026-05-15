/**
 * WhatsApp AI Assistant - Login API
 */

import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/db';
import { successResponse, errorResponse } from '@/lib/utils';
import { z } from 'zod';
import { handleZodError } from '@/lib/validation';

const loginSchema = z.object({
    email: z.string().email('Geçerli bir e-posta adresi girin'),
    password: z.string().min(1, 'Şifre alanı boş bırakılamaz'),
});

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        // Zod Validation
        const validationResult = loginSchema.safeParse(body);
        if (!validationResult.success) {
            return handleZodError(validationResult.error);
        }

        const { email, password } = validationResult.data;

        const supabase = getSupabaseAdmin();

        const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (authError) {
            console.error('Auth error:', authError);
            return NextResponse.json(
                errorResponse('AUTH_ERROR', 'E-posta veya şifre hatalı'),
                { status: 401 }
            );
        }

        const { data: business } = await supabase
            .from('businesses')
            .select('*')
            .eq('user_id', authData.user.id)
            .single();

        return NextResponse.json(
            successResponse({
                user: {
                    id: authData.user.id,
                    email: authData.user.email,
                },
                business: business ? {
                    id: business.id,
                    name: business.name,
                    sector: business.sector,
                    whatsappConnected: !!business.whatsapp_phone_id,
                } : null,
                session: {
                    accessToken: authData.session?.access_token,
                    refreshToken: authData.session?.refresh_token,
                    expiresAt: authData.session?.expires_at,
                },
            })
        );
    } catch (error) {
        console.error('Login error:', error);
        return NextResponse.json(
            errorResponse('INTERNAL_ERROR', 'Sunucu hatası'),
            { status: 500 }
        );
    }
}
