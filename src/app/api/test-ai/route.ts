/**
 * WhatsApp AI Global Test Endpoint
 */

import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/db';
import { generateAIResponse } from '@/lib/ai';
import { successResponse, errorResponse } from '@/lib/utils';
import { z } from 'zod';
import { handleZodError } from '@/lib/validation';

export const dynamic = 'force-dynamic';

const testAiSchema = z.object({
    message: z.string().min(1, 'Mesaj boş olamaz'),
    systemPrompt: z.string().optional(),
    temperature: z.number().min(0).max(1).optional().default(0.7),
    model: z.string().optional().default('llama-3.3-70b-versatile'),
});

export async function POST(request: NextRequest) {
    try {
        const authHeader = request.headers.get('Authorization') || request.headers.get('authorization');

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return NextResponse.json(
                errorResponse('UNAUTHORIZED', 'Authorization token required'),
                { status: 401 }
            );
        }

        const token = authHeader.replace('Bearer ', '');
        const supabase = getSupabaseAdmin();

        const { data: { user }, error: authError } = await supabase.auth.getUser(token);

        if (authError || !user) {
            return NextResponse.json(
                errorResponse('INVALID_TOKEN', 'Invalid or expired token'),
                { status: 401 }
            );
        }

        const body = await request.json();

        const parseResult = testAiSchema.safeParse(body);
        if (!parseResult.success) {
            return handleZodError(parseResult.error);
        }

        const { message, systemPrompt, temperature, model } = parseResult.data;

        const mockContext = {
            name: 'Test İşletmesi',
            sector: 'Genel',
            description: 'Bu bir test simülasyonudur.',
            instructions: systemPrompt || 'Sen yardımsever bir asistansın.',
            faqs: []
        };

        const response = await generateAIResponse(message, mockContext, {
            temperature,
            model
        });

        if (!response) {
            return NextResponse.json(errorResponse('AI_ERROR', 'AI yanıt üretemedi'), { status: 500 });
        }

        return NextResponse.json(successResponse(response));

    } catch (error: any) {
        console.error('Test AI error:', error);
        return NextResponse.json(errorResponse('INTERNAL_ERROR', error.message || 'Internal Server Error'), { status: 500 });
    }
}
