/**
 * n8nWebhookService.js
 * Sends lead data to the n8n automation workflow via HTTP POST.
 * Reads the URL and secret only from environment variables (N8N_WEBHOOK_URL,
 * N8N_WEBHOOK_SECRET). If either is missing, forwarding is skipped and logged.
 * Falls back gracefully so lead is never lost if n8n is unreachable.
 */

// Timeout for webhook requests (ms) - keeps server responsive on free Render tier
const WEBHOOK_TIMEOUT_MS = 15000;

/**
 * Sends lead data to the configured n8n webhook.
 * @param {object} leadData - The lead payload (fullName, email, websiteUrl, source, etc.)
 * @returns {Promise<object>} n8n response JSON, { success: true } fallback,
 *   or { success: false, skipped: true } when n8n is not configured
 */
const sendToN8nWebhook = async (leadData) => {
  const webhookUrl = process.env.N8N_WEBHOOK_URL;
  const webhookSecret = process.env.N8N_WEBHOOK_SECRET;

  if (!webhookUrl || !webhookSecret) {
    const missing = [!webhookUrl && "N8N_WEBHOOK_URL", !webhookSecret && "N8N_WEBHOOK_SECRET"]
      .filter(Boolean)
      .join(", ");
    console.warn(`⚠️  n8n forwarding skipped for ${leadData.email}: missing ${missing}`);
    return { success: false, skipped: true, reason: `missing ${missing}` };
  }

  // Abort controller for request timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), WEBHOOK_TIMEOUT_MS);

  try {
    console.log(`📤 Sending lead to n8n: ${leadData.email} | URL: ${webhookUrl}`);

    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-webhook-secret": webhookSecret
      },
      body: JSON.stringify({
        ...leadData,
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || "development"
      }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`n8n returned HTTP ${response.status}: ${body}`);
    }

    console.log(`✅ n8n webhook success for ${leadData.email}`);

    // Handle non-JSON responses (n8n can return plain text in test mode)
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      return await response.json();
    }
    return { success: true };

  } catch (error) {
    clearTimeout(timeoutId);

    if (error.name === "AbortError") {
      console.error(`⏱️  n8n webhook timed out after ${WEBHOOK_TIMEOUT_MS}ms for ${leadData.email}`);
      throw new Error(`n8n webhook timed out after ${WEBHOOK_TIMEOUT_MS}ms`);
    }

    console.error(`❌ n8n webhook error for ${leadData.email}:`, error.message);
    throw error;
  }
};

/**
 * Diagnostic ping to check if n8n is reachable (does not trigger workflow).
 * @returns {Promise<boolean>} true if n8n server responds
 */
const pingN8n = async () => {
  const webhookUrl = process.env.N8N_WEBHOOK_URL;
  if (!webhookUrl) return false;
  const baseUrl = webhookUrl.replace(/\/webhook.*$/, "");

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    const response = await fetch(baseUrl, { signal: controller.signal });
    clearTimeout(timeoutId);
    return response.status < 500;
  } catch {
    return false;
  }
};

module.exports = { sendToN8nWebhook, pingN8n };
