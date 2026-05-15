
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Admin client gerekli çünkü silme işlemi yapacağız
const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(request: NextRequest) {
    try {
        console.log('🧹 Starting cleanup duplicates...');

        // 1. Tüm conversationları çek
        const { data: conversations, error } = await supabaseAdmin
            .from('conversations')
            .select('*')
            .order('created_at', { ascending: true }); // Eskiden yeniye

        if (error) throw error;
        if (!conversations || conversations.length === 0) return NextResponse.json({ message: 'No conversations found' });

        const phoneMap = new Map<string, string[]>(); // phone -> [id1, id2, id3]

        // 2. Grupla
        conversations.forEach(conv => {
            const key = `${conv.business_id}_${conv.customer_phone}`;
            if (!phoneMap.has(key)) {
                phoneMap.set(key, []);
            }
            phoneMap.get(key)?.push(conv.id);
        });

        const updates = [];
        const deletes = [];

        // 3. Birleştir
        for (const [key, ids] of Array.from(phoneMap.entries())) {
            if (ids.length > 1) {
                // Birden fazla ID var!
                const mainId = ids[0]; // İlk oluşturulanı (en eskiyi) ana ID yapalım
                const duplicateIds = ids.slice(1); // Diğerleri duplicate

                console.log(`Processing duplicates for ${key}: Main=${mainId}, Dups=${duplicateIds.length}`);

                // Mesajları duplicate'lerden ana ID'ye taşı
                for (const dupId of duplicateIds) {
                    // Update messages
                    const { error: updateError } = await supabaseAdmin
                        .from('messages')
                        .update({ conversation_id: mainId })
                        .eq('conversation_id', dupId);

                    if (updateError) console.error('Error moving messages:', updateError);

                    // Duplicate conversation'ı sil
                    deletes.push(dupId);
                }
            }
        }

        // 4. Sil
        if (deletes.length > 0) {
            const { error: deleteError } = await supabaseAdmin
                .from('conversations')
                .delete()
                .in('id', deletes);

            if (deleteError) throw deleteError;
        }

        return NextResponse.json({
            success: true,
            merged_count: deletes.length,
            details: `Merged ${deletes.length} duplicate conversations.`
        });

    } catch (error: any) {
        console.error('Fix error:', error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
