/**
 * WhatsApp AI Assistant - WhatsApp Module Export
 */

export * from './client';

import { WhatsAppClient } from './client';

export async function sendWhatsAppMessage(
    phoneNumberId: string,
    accessToken: string,
    to: string,
    text: string
): Promise<string> {
    const client = new WhatsAppClient(phoneNumberId, accessToken);
    return client.sendTextMessage(to, text);
}
