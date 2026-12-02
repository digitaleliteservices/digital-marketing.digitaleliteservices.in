/**
 * Common API Service for Digital Elite Services
 * Endpoint: http://localhost:5000/api/enquiry
 */

//export const ENQUIRY_API_URL ='http://localhost:5000/digitaleliteservice/enquiry';
export const ENQUIRY_API_URL ='https://server.plumeriaresort.in/digitaleliteservice/enquiry'

//export const DEFAULT_API_BASE_URL = 'http://localhost:5000'
export const DEFAULT_API_BASE_URL = 'https://server.plumeriaresort.in';

/**
 * Resolve the API base URL from Vite env with a safe local fallback.
 * @returns {string}
 */
export function getApiBaseUrl() {
  const envUrl = import.meta.env.VITE_API_URL?.trim();
  return (envUrl || DEFAULT_API_BASE_URL).replace(/\/+$/, '');
}

function pickFirstString(candidates) {
  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim().length > 0) {
      return candidate.trim();
    }
  }
  return '';
}

function extractChatbotReply(data, fallbackText = '') {
  if (typeof data === 'string') {
    return data.trim();
  }

  if (!data || typeof data !== 'object') {
    return fallbackText.trim();
  }

  const nested = data.data && typeof data.data === 'object' ? data.data : null;

  const directReply = pickFirstString([
    data.reply,
    data.message,
    data.response,
    data.answer,
    data.text,
    data.output_text,
    data.botReply,
    data.botMessage,
    data.content,
    nested?.reply,
    nested?.message,
    nested?.response,
    nested?.answer,
    nested?.text,
    nested?.output_text,
    nested?.botReply,
    nested?.botMessage,
    nested?.content,
  ]);

  if (directReply) {
    return directReply;
  }

  const outputItems = Array.isArray(data.output)
    ? data.output
    : Array.isArray(nested?.output)
      ? nested.output
      : null;

  if (outputItems) {
    const outputText = outputItems
      .flatMap((item) => (Array.isArray(item?.content) ? item.content : []))
      .map((part) => (typeof part?.text === 'string' ? part.text : ''))
      .filter(Boolean)
      .join('\n')
      .trim();
    if (outputText) {
      return outputText;
    }
  }

  const choicesText = pickFirstString([
    data.choices?.[0]?.message?.content,
    data.choices?.[0]?.text,
    nested?.choices?.[0]?.message?.content,
  ]);

  if (choicesText) {
    return choicesText;
  }

  return fallbackText.trim();
}

function extractChatbotResponseId(data, fallbackId = null) {
  if (!data || typeof data !== 'object') {
    return fallbackId;
  }

  const nested = data.data && typeof data.data === 'object' ? data.data : null;

  const id = pickFirstString([
    data.responseId,
    data.previousResponseId,
    data.response_id,
    data.previous_response_id,
    data.id,
    nested?.responseId,
    nested?.previousResponseId,
    nested?.response_id,
    nested?.previous_response_id,
    nested?.id,
  ]);

  return id || fallbackId;
}

function extractChatbotOptions(data) {
  if (!data || typeof data !== 'object') {
    return [];
  }

  const nested = data.data && typeof data.data === 'object' ? data.data : null;
  const candidateArrays = [
    data.options,
    data.suggestions,
    data.quickReplies,
    data.quick_replies,
    data.followUps,
    data.follow_ups,
    data.followUpQuestions,
    nested?.options,
    nested?.suggestions,
    nested?.quickReplies,
    nested?.quick_replies,
    nested?.followUps,
  ];

  for (const list of candidateArrays) {
    if (Array.isArray(list) && list.length > 0) {
      const normalized = list
        .map((item) => {
          if (typeof item === 'string') return item.trim();
          if (item && typeof item === 'object') {
            return pickFirstString([item.label, item.title, item.text, item.question, item.value]);
          }
          return '';
        })
        .filter(Boolean)
        .slice(0, 5);
      if (normalized.length > 0) {
        return normalized;
      }
    }
  }

  return [];
}

/**
 * Send a user message to the Digital Elite Services chatbot API.
 * Maintains conversation continuity via previousResponseId.
 *
 * @param {Object} payload
 * @param {string} payload.message
 * @param {string|null} [payload.previousResponseId]
 * @param {AbortSignal} [payload.signal]
 * @returns {Promise<{reply: string, responseId: string|null, options: string[], data: any}>}
 */
export async function sendChatbotMessage({
  message,
  previousResponseId = null,
  signal,
}) {
  const trimmedMessage = (message || '').trim();
  if (!trimmedMessage) {
    throw new Error('Please enter a message before sending.');
  }

  const responseId = previousResponseId ?? null;
  const endpoint = `${getApiBaseUrl()}/digitaleliteservice/chatbot`;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: trimmedMessage,
        previousResponseId: responseId,
      }),
      signal,
    });

    const rawText = await response.text().catch(() => '');
    let data = null;
    if (rawText) {
      try {
        data = JSON.parse(rawText);
      } catch {
        data = null;
      }
    }

    if (!response.ok) {
      const errorMsg =
        pickFirstString([
          data?.error?.message,
          typeof data?.error === 'string' ? data.error : '',
          data?.message,
          data?.reply,
          rawText,
        ]) || `Chatbot server responded with status ${response.status}`;
      throw new Error(errorMsg);
    }

    if (data && typeof data === 'object' && data.success === false) {
      const errorMsg =
        pickFirstString([
          data?.error?.message,
          typeof data?.error === 'string' ? data.error : '',
          data?.message,
        ]) || 'Unable to process your chat request.';
      throw new Error(errorMsg);
    }

    const reply = extractChatbotReply(data, rawText);
    if (!reply) {
      throw new Error('Received an empty response from the chatbot server.');
    }

    const nextResponseId = extractChatbotResponseId(data, responseId);
    const options = extractChatbotOptions(data);

    return {
      reply,
      responseId: nextResponseId,
      options,
      data,
    };
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error;
    }
    if (error.name === 'TypeError' && error.message.toLowerCase().includes('fetch')) {
      throw new Error(
        `Unable to reach the chatbot API at ${endpoint}. Please ensure the server is running.`
      );
    }
    throw error;
  }
}

/**
 * Submit lead enquiry form to the common backend API
 * Maintains the exact required input fields: { name, email, phone, message }
 *
 * @param {Object} payload
 * @param {string} payload.name
 * @param {string} payload.email
 * @param {string} payload.phone
 * @param {string} payload.message
 * @returns {Promise<{success: boolean, message: string, data?: any}>}
 */
export async function submitLeadEnquiry({ name, email, phone, message }) {
  const trimmedName = (name || '').trim();
  const trimmedEmail = (email || '').trim().toLowerCase();
  const trimmedPhone = (phone || '').trim();
  const trimmedMessage = (message || '').trim();

  // Validate required fields
  if (!trimmedName) {
    throw new Error('Please enter your full name.');
  }
  if (!trimmedEmail) {
    throw new Error('Please enter your email address.');
  }
  const emailRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;
  if (!emailRegex.test(trimmedEmail)) {
    throw new Error('Please provide a valid email address.');
  }
  if (!trimmedPhone) {
    throw new Error('Please enter your phone number.');
  }
  const rawDigits = trimmedPhone.replace(/\D/g, '');
  const indianDigits =
    rawDigits.length === 12 && rawDigits.startsWith('91')
      ? rawDigits.slice(2)
      : rawDigits;
  if (!/^[6-9]\d{9}$/.test(indianDigits)) {
    throw new Error(
      'Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.'
    );
  }
  if (!trimmedMessage) {
    throw new Error('Please provide your requirement or message.');
  }

  try {
    const response = await fetch(ENQUIRY_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        message: trimmedMessage,
      }),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const errorMsg =
        data?.message || `Server responded with status ${response.status}`;
      throw new Error(errorMsg);
    }

    // Trigger Meta Pixel 'Lead' event if pixel is initialized
    if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
      try {
        window.fbq('track', 'Lead');
      } catch (err) {
        console.warn('Meta Pixel tracking error:', err);
      }
    }

    return {
      success: true,
      message: data?.message || 'Enquiry submitted successfully!',
      data,
    };
  } catch (error) {
    if (error.name === 'TypeError' && error.message.toLowerCase().includes('fetch')) {
      throw new Error(
        `Unable to reach the enquiry API server at ${ENQUIRY_API_URL}. Please ensure the server is active.`
      );
    }
    throw error;
  }
}
