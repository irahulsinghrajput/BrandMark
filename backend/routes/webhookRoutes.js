/**
 * webhookRoutes.js
 * ─────────────────────────────────────────────────────
 * Meta (Facebook / Instagram / WhatsApp) Webhook Router
 *
 * Handles:
 *  GET  /api/webhooks/meta  → Challenge handshake verification
 *  POST /api/webhooks/meta  → Incoming event dispatcher
 *
 * Incoming payloads are:
 *  1. Classified by channel (whatsapp / instagram / facebook)
 *  2. Logged for Render diagnostics
 *  3. Forwarded asynchronously to n8n for AI processing
 *  4. Routed to the MetaWebhookController for any sync side-effects
 */

const express = require('express');
const router  = express.Router();
const metaWebhookController = require('../controllers/metaWebhookController');

// ─── Configuration (env only — no hard-coded fallbacks) ──────────────────────
// Read at call time so a missing value is never replaced by a default secret.
const getVerifyToken = () => process.env.META_VERIFY_TOKEN  || '';
const getN8nUrl      = () => process.env.N8N_WEBHOOK_URL    || '';
const getN8nSecret   = () => process.env.N8N_WEBHOOK_SECRET || '';

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Classify which Meta channel sent this payload.
 * @param {object} body - Raw webhook body
 * @returns {'whatsapp'|'instagram'|'facebook'|'unknown'}
 */
function classifyChannel(body) {
  const obj = body.object || '';
  if (obj === 'whatsapp_business_account') return 'whatsapp';
  if (obj === 'instagram')                 return 'instagram';
  if (obj === 'page')                      return 'facebook';
  return 'unknown';
}

/**
 * Extract the first message text from a WhatsApp / Instagram payload.
 * @param {object} body
 * @returns {{ senderId: string, text: string, channel: string } | null}
 */
function extractMessage(body, channel) {
  try {
    if (channel === 'whatsapp') {
      const entry   = body.entry?.[0];
      const changes = entry?.changes?.[0];
      const msg     = changes?.value?.messages?.[0];
      if (!msg) return null;
      return {
        senderId:    msg.from,
        text:        msg.text?.body || '',
        messageType: msg.type       || 'text',
        channel,
        phoneNumberId: changes?.value?.metadata?.phone_number_id,
        timestamp:   msg.timestamp
      };
    }

    if (channel === 'instagram') {
      const entry    = body.entry?.[0];
      const msg      = entry?.messaging?.[0];
      if (!msg) return null;
      return {
        senderId: msg.sender?.id,
        text:     msg.message?.text || '',
        messageType: 'text',
        channel,
        timestamp: msg.timestamp
      };
    }

    if (channel === 'facebook') {
      const entry = body.entry?.[0];
      const msg   = entry?.messaging?.[0];
      if (!msg) return null;
      return {
        senderId: msg.sender?.id,
        text:     msg.message?.text || '',
        messageType: 'text',
        channel,
        pageId: entry.id,
        timestamp: msg.timestamp
      };
    }
  } catch (err) {
    console.error('[MetaWebhook] extractMessage error:', err.message);
  }
  return null;
}

/**
 * Forward event to n8n asynchronously (fire-and-forget).
 * Wraps the raw Meta payload with enriched metadata.
 */
async function forwardToN8n(payload) {
  const n8nUrl    = getN8nUrl();
  const n8nSecret = getN8nSecret();
  if (!n8nUrl || !n8nSecret) {
    const missing = [!n8nUrl && 'N8N_WEBHOOK_URL', !n8nSecret && 'N8N_WEBHOOK_SECRET']
      .filter(Boolean)
      .join(', ');
    console.warn(`[MetaWebhook→n8n] ⚠️ Forwarding skipped for ${payload.channel} event: missing ${missing}`);
    return;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);

  try {
    const res = await fetch(n8nUrl, {
      method: 'POST',
      headers: {
        'Content-Type':   'application/json',
        'x-webhook-secret': n8nSecret,
        'x-source-channel': payload.channel || 'meta'
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    clearTimeout(timer);

    if (!res.ok) {
      console.error(`[MetaWebhook→n8n] HTTP ${res.status}: ${await res.text()}`);
    } else {
      console.log(`[MetaWebhook→n8n] ✅ Forwarded ${payload.channel} event (${res.status})`);
    }
  } catch (err) {
    clearTimeout(timer);
    if (err.name === 'AbortError') {
      console.error('[MetaWebhook→n8n] ⏱️ Request timed out after 10s');
    } else {
      console.error('[MetaWebhook→n8n] ❌ Forward error:', err.message);
    }
  }
}

// ─── GET /api/webhooks/meta ─── Challenge Verification ───────────────────────
router.get('/meta', (req, res) => {
  console.log('ENTIRE REQ.QUERY:', req.query);
  console.log('RAW URL:', req.originalUrl);
  const urlObj = new URL(req.originalUrl, `http://${req.headers.host || 'localhost'}`);
  const mode      = urlObj.searchParams.get('hub.mode');
  const token     = urlObj.searchParams.get('hub.verify_token');
  const challenge = urlObj.searchParams.get('hub.challenge');
  const verifyToken = getVerifyToken();

  if (!verifyToken) {
    console.error('[MetaWebhook] ⛔ Verification refused — META_VERIFY_TOKEN is not set');
    return res.sendStatus(403);
  }

  console.log('[MetaWebhook] 🔐 Verification request — mode:', mode, '| token match:', token === verifyToken);

  if (mode === 'subscribe' && token === verifyToken) {
    console.log('[MetaWebhook] ✅ Webhook VERIFIED — returning challenge');
    return res.status(200).send(challenge);
  }

  console.warn('[MetaWebhook] ⛔ Verification FAILED — invalid token');
  return res.sendStatus(403);
});

// ─── POST /api/webhooks/meta ─── Incoming Event Handler ──────────────────────
router.post('/meta', (req, res) => {
  const body    = req.body;
  const channel = classifyChannel(body);
  const message = extractMessage(body, channel);

  // ─ Diagnostic logs (visible on Render) ─
  console.log(`[MetaWebhook] 📨 Incoming event | Channel: ${channel} | Object: ${body.object}`);
  if (message) {
    console.log(`[MetaWebhook]   From: ${message.senderId} | Text: "${message.text?.substring(0, 80)}" | Type: ${message.messageType}`);
  }

  // ─ Respond immediately with 200 (required by Meta — must be < 20s) ─
  res.status(200).send('EVENT_RECEIVED');

  // ─ Async processing (non-blocking) ─
  setImmediate(async () => {
    try {
      // 1. Forward enriched payload to n8n for AI processing
      const n8nPayload = {
        source:   'meta_webhook',
        channel,
        object:   body.object,
        message:  message || null,
        rawBody:  body,
        receivedAt: new Date().toISOString()
      };
      await forwardToN8n(n8nPayload);

      // 2. Trigger local controller for any sync side-effects
      if (message) {
        await metaWebhookController.handleIncomingMessage(message);
      }
    } catch (err) {
      console.error('[MetaWebhook] Async processing error:', err.message);
    }
  });
});

// ─── GET /api/webhooks/health ─── Webhook health check ───────────────────────
router.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    service: 'Meta Webhook Router',
    verifyTokenConfigured: !!getVerifyToken(),
    n8nConfigured: !!(getN8nUrl() && getN8nSecret()),
    n8nUrl: getN8nUrl() ? getN8nUrl().replace(/\/webhook.*$/, '/webhook/***') : null,
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
