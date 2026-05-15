/**
 * WhatsApp AI Assistant - Conversation Toggle API
 */

import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/db';
import { TablesUpdate } from '@/lib/db/types';

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const body = await request.json();
        const { is_paused } = body;
        const conversationId = params.id;

        if (typeof is_paused !== 'boolean') {
            return NextResponse.json({ success: false, error: 'is_paused must be boolean' }, { status: 400 });
        }

        const supabase = getSupabaseAdmin();

        const updateData: TablesUpdate<'conversations'> = {
            is_ai_paused: is_paused
        };

        const { data, error } = await supabase
            .from('conversations')
            .update(updateData)
            .eq('id', conversationId)
            .select()
            .single();

        if (error) {
            return NextResponse.json({ success: false, error: error.message }, { status: 500 });
        }

        return NextResponse.json({ success: true, data });

    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
