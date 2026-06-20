import twilio from 'twilio';
import dotenv from 'dotenv';

dotenv.config();

const accountSid = process.env.TWILIO_ACCOUNT_SID?.trim();
const authToken = process.env.TWILIO_AUTH_TOKEN?.trim();

// Twilio WhatsApp Sandbox sender number
const WHATSAPP_FROM = 'whatsapp:+14155238886';

console.log('[WhatsApp Service] Twilio SID loaded:', accountSid ? `${accountSid.substring(0, 6)}...` : 'MISSING');
console.log('[WhatsApp Service] Sender:', WHATSAPP_FROM);

let client;
try {
  if (accountSid && authToken) {
    client = twilio(accountSid, authToken);
    console.log('[WhatsApp Service] Twilio client initialized successfully');
  } else {
    console.warn('[WhatsApp Service] Twilio client NOT initialized — missing TWILIO_ACCOUNT_SID or TWILIO_AUTH_TOKEN');
  }
} catch (err) {
  console.error('[WhatsApp Service] Failed to initialize Twilio client:', err.message);
}

/**
 * Send a WhatsApp message via Twilio.
 * Function name kept as sendSMS for backward compatibility with controllers.
 * @param {string} to - Recipient phone number (E.164 format, e.g. "+918099735590")
 * @param {string} message - Message body text
 * @returns {Promise<object>} Twilio message response
 */
export const sendSMS = async (to, message) => {
  if (!client) {
    throw new Error('Twilio client is not initialized. Check environment variables.');
  }

  // Prefix recipient with "whatsapp:" if not already present
  const recipient = to.startsWith('whatsapp:') ? to : `whatsapp:${to}`;

  console.log(`[WhatsApp Service] Sending message to ${recipient} from ${WHATSAPP_FROM}...`);

  try {
    const result = await client.messages.create({
      body: message,
      from: WHATSAPP_FROM,
      to: recipient,
    });

    console.log(`[WhatsApp Service] Message sent successfully — SID: ${result.sid}`);
    return result;
  } catch (err) {
    console.error(`[WhatsApp Service] Failed to send WhatsApp to ${recipient}:`, err.message);
    throw err;
  }
};
