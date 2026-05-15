/**
 * Mesaja - Health Check & DB Test API
 */

import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/db';

export async function GET() {
    const checks = {
        server: true,
        supabase: false,
        database: false,
        tables: {
            businesses: false,
            faqs: false,
            messages: false,
            conversations: false,
        },
        error: null as string | null,
    };

    try {
        const supabase = getSupabaseAdmin();
        checks.supabase = true;

        // Test businesses table
        const { error: bizError, count: bizCount } = await supabase
            .from('businesses')
            .select('*', { count: 'exact', head: true });

        if (!bizError) {
            checks.tables.businesses = true;
            checks.database = true;
        }

        // Test faqs table
        const { error: faqError } = await supabase
            .from('faqs')
            .select('*', { count: 'exact', head: true });

        if (!faqError) checks.tables.faqs = true;

        // Test messages table
        const { error: msgError } = await supabase
            .from('messages')
            .select('*', { count: 'exact', head: true });

        if (!msgError) checks.tables.messages = true;

        // Test conversations table
        const { error: convError } = await supabase
            .from('conversations')
            .select('*', { count: 'exact', head: true });

        if (!convError) checks.tables.conversations = true;

        // Get actual counts
        const stats = {
            businessCount: bizCount || 0,
        };

        return NextResponse.json({
            status: 'ok',
            checks,
            stats,
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        checks.error = error instanceof Error ? error.message : 'Unknown error';
        return NextResponse.json({
            status: 'error',
            checks,
            timestamp: new Date().toISOString(),
        }, { status: 500 });
    }
}
