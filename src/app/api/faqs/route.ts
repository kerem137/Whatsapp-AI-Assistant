/**
 * WhatsApp AI Assistant - FAQs API
 * SECURED VERSION 🔒
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { successResponse, errorResponse } from '@/lib/utils';
import { z } from 'zod';
import { handleZodError } from '@/lib/validation';
import { TablesInsert, TablesUpdate } from '@/lib/db/types';

const faqCreateSchema = z.object({
    businessId: z.string().uuid('Geçerli bir İşletme ID (UUID) gerekli'),
    question: z.string().min(5, 'Soru en az 5 karakter olmalı'),
    answer: z.string().min(5, 'Cevap en az 5 karakter olmalı'),
    category: z.string().optional(),
    keywords: z.array(z.string()).optional(),
});

const faqUpdateSchema = z.object({
    id: z.string().uuid('Geçerli bir SSS ID (UUID) gerekli'),
    question: z.string().min(5, 'Soru en az 5 karakter olmalı').optional(),
    answer: z.string().min(5, 'Cevap en az 5 karakter olmalı').optional(),
    category: z.string().optional(),
    keywords: z.array(z.string()).optional(),
    isActive: z.boolean().optional(),
});

export const dynamic = 'force-dynamic';

// --- AUTH HELPER ---
async function authenticate(request: NextRequest) {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader) return null;
    const token = authHeader.replace('Bearer ', '');
    const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        { global: { headers: { Authorization: `Bearer ${token}` } } }
    );
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) return null;
    return user;
}

// ADMIN Client
function getAdminClient() {
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
    );
}

// --- API ROUTES ---

export async function GET(request: NextRequest) {
    try {
        const user = await authenticate(request);
        if (!user) return NextResponse.json(errorResponse('UNAUTHORIZED', 'Invalid token'), { status: 401 });

        const searchParams = request.nextUrl.searchParams;
        const businessId = searchParams.get('businessId');

        if (!businessId) {
            return NextResponse.json(errorResponse('MISSING_BUSINESS_ID', 'Business ID is required'), { status: 400 });
        }

        const supabase = getAdminClient();

        // Ownership Check
        const { data: business } = await supabase.from('businesses').select('user_id').eq('id', businessId).single();
        if (!business || business.user_id !== user.id) {
            return NextResponse.json(errorResponse('FORBIDDEN', 'Access denied'), { status: 403 });
        }

        const { data: faqs, error } = await supabase
            .from('faqs')
            .select('*')
            .eq('business_id', businessId)
            .order('usage_count', { ascending: false });

        if (error) throw error;
        return NextResponse.json(successResponse(faqs));

    } catch (error: any) {
        return NextResponse.json(errorResponse('INTERNAL_ERROR', error.message), { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    try {
        const user = await authenticate(request);
        if (!user) return NextResponse.json(errorResponse('UNAUTHORIZED', 'Invalid token'), { status: 401 });

        const body = await request.json();

        // Zod Validation
        const validationResult = faqCreateSchema.safeParse(body);
        if (!validationResult.success) {
            return handleZodError(validationResult.error);
        }

        const { businessId, question, answer, category, keywords } = validationResult.data;

        const supabase = getAdminClient();

        // Ownership Check
        const { data: businessData } = await supabase.from('businesses').select('id, user_id, subscription_tier').eq('id', businessId).single();
        if (!businessData || businessData.user_id !== user.id) {
            return NextResponse.json(errorResponse('FORBIDDEN', 'Access denied'), { status: 403 });
        }

        // Limit Check
        const { count: faqCount } = await supabase.from('faqs').select('*', { count: 'exact', head: true }).eq('business_id', businessId);
        const limits: Record<string, number> = { 'free': 10, 'starter': 999999, 'pro': 999999, 'enterprise': 999999 };
        const tier = businessData.subscription_tier || 'free';
        const limit = limits[tier] || 10;

        if ((faqCount || 0) >= limit) {
            return NextResponse.json(errorResponse('FAQ_LIMIT_REACHED', `Limit reached (${limit})`), { status: 403 });
        }

        const faqInsert: TablesInsert<'faqs'> = {
            business_id: businessId,
            question,
            answer,
            category: category || 'general',
            keywords: keywords || [],
        };

        const { data: faq, error } = await supabase
            .from('faqs')
            .insert(faqInsert)
            .select()
            .single();

        if (error) throw error;
        return NextResponse.json(successResponse(faq), { status: 201 });

    } catch (error: any) {
        return NextResponse.json(errorResponse('INTERNAL_ERROR', error.message), { status: 500 });
    }
}

export async function PUT(request: NextRequest) {
    try {
        const user = await authenticate(request);
        if (!user) return NextResponse.json(errorResponse('UNAUTHORIZED', 'Invalid token'), { status: 401 });

        const body = await request.json();

        // Zod Validation
        const validationResult = faqUpdateSchema.safeParse(body);
        if (!validationResult.success) {
            return handleZodError(validationResult.error);
        }

        const { id, question, answer, category, keywords, isActive } = validationResult.data;

        const supabase = getAdminClient();

        // Güvenlik: Önce FAQ'yu bul, sonra Business sahibini kontrol et
        const { data: faqInfo } = await supabase.from('faqs').select('business_id').eq('id', id).single();
        if (!faqInfo) return NextResponse.json(errorResponse('NOT_FOUND', 'FAQ not found'), { status: 404 });

        const { data: business } = await supabase.from('businesses').select('user_id').eq('id', faqInfo.business_id).single();
        if (!business || business.user_id !== user.id) {
            return NextResponse.json(errorResponse('FORBIDDEN', 'Access denied'), { status: 403 });
        }

        const updateData: TablesUpdate<'faqs'> = {};
        if (question !== undefined) updateData.question = question;
        if (answer !== undefined) updateData.answer = answer;
        if (category !== undefined) updateData.category = category;
        if (keywords !== undefined) updateData.keywords = keywords;
        if (isActive !== undefined) updateData.is_active = isActive;

        const { data: faq, error } = await supabase.from('faqs').update(updateData).eq('id', id).select().single();

        if (error) throw error;
        return NextResponse.json(successResponse(faq));

    } catch (error: any) {
        return NextResponse.json(errorResponse('INTERNAL_ERROR', error.message), { status: 500 });
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const user = await authenticate(request);
        if (!user) return NextResponse.json(errorResponse('UNAUTHORIZED', 'Invalid token'), { status: 401 });

        const searchParams = request.nextUrl.searchParams;
        const id = searchParams.get('id');

        if (!id) return NextResponse.json(errorResponse('VALIDATION_ERROR', 'ID required'), { status: 400 });

        const supabase = getAdminClient();

        // Güvenlik: Sahiplik kontrolü
        const { data: faqInfo } = await supabase.from('faqs').select('business_id').eq('id', id).single();
        if (!faqInfo) return NextResponse.json(errorResponse('NOT_FOUND', 'FAQ not found'), { status: 404 });

        const { data: business } = await supabase.from('businesses').select('user_id').eq('id', faqInfo.business_id).single();
        if (!business || business.user_id !== user.id) {
            return NextResponse.json(errorResponse('FORBIDDEN', 'Access denied'), { status: 403 });
        }

        const { error } = await supabase.from('faqs').delete().eq('id', id);
        if (error) throw error;

        return NextResponse.json(successResponse({ deleted: true }));

    } catch (error: any) {
        return NextResponse.json(errorResponse('INTERNAL_ERROR', error.message), { status: 500 });
    }
}
