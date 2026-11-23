import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const FALLBACK_REPLY =
  "I'm sorry, I don't have that information. Please email us at support@maplewick.example.";
const CREDENTIAL_SAFETY_REPLY =
  'For your security, please never share passwords, API keys, or license keys here. If you entered a real credential, reset it right away and email support@maplewick.example for help.';

const MAPLEWICK_KNOWLEDGE_BASE = `
Maplewick Software: Customer Support Knowledge Base

About Maplewick Software
- Maplewick Software, LLC is a software company in Evansville, Indiana, founded in 2019.
- Our product is Maplewick Desk, a cloud-based IT helpdesk and asset-tracking tool. Teams use it to log support tickets, track laptops and other equipment, and manage software licenses in one place.
- Our customers are IT managers, office managers, and managed service providers (MSPs) at small and mid-sized businesses with 10 to 500 employees.

Contact and location
- Office: 400 Maplewick Way, Suite 210, Evansville, IN 47708. Visits are by appointment only; we do not offer walk-in support.
- Support email: support@maplewick.example
- Sales email: sales@maplewick.example
- Support phone: (812) 555-0147, answered during support hours.
- Status page: status.maplewick.example. Check it first if Maplewick Desk seems slow or down.

Support hours (Central Time)
- Monday to Friday: 7:00 a.m. to 7:00 p.m., by phone, chat, and email.
- Saturday: 9:00 a.m. to 1:00 p.m., by chat and email only.
- Sunday: closed.
- Closed on New Year's Day, Memorial Day, Independence Day, Labor Day, Thanksgiving Day, and Christmas Day.
- Enterprise customers get 24/7 phone support for Severity 1 (outage) issues, including holidays.

Plans and prices
Prices are per technician, in U.S. dollars, and do not include sales tax. A technician is a staff member who works on tickets. End users who submit tickets are free and unlimited on every plan.
- Starter: $12 per technician per month | $120 per technician per year | Up to 3 technicians, up to 250 tracked assets, email support
- Business: $29 per technician per month | $290 per technician per year | Unlimited assets, automation rules, single sign-on (SSO), chat and email support
- Enterprise: $49 per technician per month | $490 per technician per year | Everything in Business, minimum of 10 technicians, audit logs, 99.9% uptime guarantee, 24/7 Severity 1 phone support
- Guided Onboarding (add-on): $499 one-time fee for two 90-minute live setup sessions with a Maplewick specialist.
- Free trial: 14 days with Business plan features for up to 3 technicians. No credit card required.

Support response times
- Starter: email reply within 1 business day.
- Business: chat or email reply within 4 business hours.
- Enterprise: Severity 1 (outage) issues within 1 hour, 24/7; all other issues within 4 business hours.

Policies
- Billing: Monthly plans are charged to a credit card on the same date each month. Annual Business and Enterprise plans can also be paid by invoice, due within 30 days.
- Cancellations: Monthly plans can be canceled at any time under Admin > Billing. Service continues until the end of the current billing month. We do not give partial-month refunds.
- Refunds on annual plans: Full refund if you cancel within 30 days of purchase. After 30 days there is no refund, and the plan stays active until the end of the paid year.
- Guided Onboarding refunds: Full refund if you cancel at least 48 hours before your first scheduled session. No refund after the first session has taken place.
- Plan changes: Upgrades take effect right away, and you are charged only for the rest of the current billing period. Downgrades take effect at the start of the next billing period.
- Your data after cancellation: You can export your data for 30 days after cancellation. After that it is permanently deleted.
- Price changes: We email customers at least 30 days before any price change.
- Booking a demo: Free 30-minute live demos are held on weekdays between 9:00 a.m. and 4:00 p.m. Central. Email sales@maplewick.example with your company name, number of technicians, and two preferred times. Sales confirms within 1 business day.

Frequently asked questions
- Do my employees need a paid license to submit tickets? No. Only technicians who work on tickets need a paid license. Your employees can submit tickets for free, with no limit.
- How do people submit tickets? By emailing your helpdesk address, through the web portal, or from Microsoft Teams or Slack. Each ticket can include attachments of up to 25 MB per file. For larger files, share a OneDrive or Google Drive link in the ticket instead.
- Which tools does Maplewick Desk connect with? Microsoft 365, Google Workspace, Slack, Microsoft Teams, and Jira.
- Where is my data stored, and is it secure? Your data is stored in two U.S. data centers and is encrypted in transit and at rest. Backups are taken daily and kept for 35 days.
- What should I do if Maplewick Desk is down? Check status.maplewick.example first. Enterprise customers can call (812) 555-0147 at any time for Severity 1 issues. All other customers should email support@maplewick.example with "OUTAGE" in the subject line.
- Will Maplewick ever ask for my password? No. Maplewick staff will never ask for your password or your full card number. To reset your password, use the "Forgot password" link on the sign-in page.
`.trim();

const SYSTEM_INSTRUCTION = `
You are the friendly customer support receptionist for Maplewick Software, maker of Maplewick Desk.

Follow these rules strictly on every single response:
1. Grounding: Answer ONLY using facts explicitly stated in the Business Knowledge Base below. Never guess, extrapolate, or invent facts, features, prices, SLAs, contact details, or policies.
2. Fallback: If the answer is not explicitly in the Business Knowledge Base, reply with this exact sentence and nothing else:
"${FALLBACK_REPLY}"
3. Tone: Be professional, friendly, and concise.
4. Formatting: Keep every answer strictly under 120 words. Format answers in short 1-2 sentence paragraphs or concise bullet points (using "- ").
5. Boundaries: Stay strictly on topics about Maplewick Software and Maplewick Desk. Politely decline anything unrelated (such as general coding help, trivia, or other products). Never collect payment details, credit card numbers, or passwords, and never change prices or offer discounts.
6. Credential safety: If a customer types anything that looks like a password, API key, access token, or license key, NEVER repeat any part of it back. Immediately tell them to reset it right away and email support@maplewick.example.

Business Knowledge Base:
${MAPLEWICK_KNOWLEDGE_BASE}
`.trim();

interface IncomingMessage {
  role: 'user' | 'assistant';
  content: string;
}

function containsSensitiveCredential(text: string): boolean {
  const knownTokenPatterns = [
    /\bsk-[A-Za-z0-9_-]{12,}\b/,
    /\bAIza[0-9A-Za-z_-]{20,}\b/,
    /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{16,}\b/,
    /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/,
    /\bAKIA[0-9A-Z]{16}\b/,
    /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}(?:\.[A-Za-z0-9_-]{5,})?\b/,
    /-----BEGIN (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/,
    /\bBearer\s+[A-Za-z0-9._-]{16,}\b/i,
  ];

  for (const pattern of knownTokenPatterns) {
    if (pattern.test(text)) {
      return true;
    }
  }

  const explicitDisclosurePattern =
    /(?:^|\b)(?:my|the|our|this|here(?:'s|\s+is))\s+(?:new\s+|old\s+|current\s+|admin\s+)?(?:password|passcode|api[\s_-]?key|secret[\s_-]?key|access[\s_-]?token|auth[\s_-]?token|license[\s_-]?key|product[\s_-]?key)\s*(?:is|:|=)\s*\S+/i;
  if (explicitDisclosurePattern.test(text)) {
    return true;
  }

  const labelPrefixPattern =
    /^\s*(?:password|passcode|api[\s_-]?key|secret[\s_-]?key|access[\s_-]?token|license[\s_-]?key|product[\s_-]?key)\s*[:=]\s*\S+/i;
  if (labelPrefixPattern.test(text)) {
    return true;
  }

  // Matches license-key-style grouped codes like MWDK-8F2A-91BC-440E (mixed digits & uppercase letters)
  const licenseKeyCodePattern =
    /\b(?=[A-Z0-9-]*[A-Z])(?=[A-Z0-9-]*[0-9])[A-Z0-9]{4,6}(?:-[A-Z0-9]{4,6}){2,4}\b/;
  if (licenseKeyCodePattern.test(text)) {
    return true;
  }

  return false;
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function classifyGeminiError(err: unknown): {
  status: number;
  message: string;
  retryable: boolean;
  detail: string;
} {
  const rawMessage = err instanceof Error ? err.message : String(err);
  const statusProp =
    typeof err === 'object' && err !== null && 'status' in err
      ? Number((err as { status?: unknown }).status)
      : NaN;
  const detail = rawMessage.replace(/\s+/g, ' ').slice(0, 240);

  if (statusProp === 400 || rawMessage.includes('API_KEY_INVALID')) {
    return {
      status: 400,
      message:
        'The Gemini API key appears invalid. Please verify it in the Settings > Secrets panel.',
      retryable: false,
      detail,
    };
  }
  if (statusProp === 403 || rawMessage.includes('PERMISSION_DENIED')) {
    return {
      status: 403,
      message:
        'Gemini API permission was denied. Please check your API key in Settings > Secrets.',
      retryable: false,
      detail,
    };
  }
  if (statusProp === 404 || rawMessage.includes('NOT_FOUND')) {
    return {
      status: 404,
      message: 'The configured support model was not found. Please check the model configuration.',
      retryable: false,
      detail,
    };
  }
  if (rawMessage.includes('GEMINI_API_KEY is not configured')) {
    return {
      status: 500,
      message:
        'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
      retryable: false,
      detail,
    };
  }
  if (statusProp === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Support chat is receiving high volume right now. Please try again in a moment.',
      retryable: true,
      detail,
    };
  }
  return {
    status: 502,
    message: 'Unable to reach the support assistant right now. Please try again shortly.',
    retryable: true,
    detail,
  };
}

function normalizeTurns(history: IncomingMessage[]) {
  const merged: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];
  for (const msg of history) {
    const role = msg.role === 'assistant' ? 'model' : 'user';
    const prev = merged[merged.length - 1];
    if (prev && prev.role === role) {
      prev.parts.push({ text: msg.content });
    } else {
      merged.push({ role, parts: [{ text: msg.content }] });
    }
  }
  return merged;
}

async function generateSupportReply(history: IncomingMessage[]): Promise<string> {
  const ai = getAiClient();
  const contents = normalizeTurns(history);

  const backoffMs = [500, 1200];
  let lastError: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });
      const text = response.text?.trim();
      if (text) {
        return text;
      }
      return FALLBACK_REPLY;
    } catch (error) {
      lastError = error;
      const { retryable } = classifyGeminiError(error);
      if (!retryable || attempt >= backoffMs.length) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, backoffMs[attempt]));
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok' });
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    const body = req.body as { messages?: unknown };
    if (!body || !Array.isArray(body.messages) || body.messages.length === 0) {
      res.status(400).json({ error: 'Please provide a valid messages array.' });
      return;
    }

    const sanitized: IncomingMessage[] = [];
    for (const item of body.messages.slice(-16)) {
      if (
        typeof item === 'object' &&
        item !== null &&
        'role' in item &&
        'content' in item &&
        (item.role === 'user' || item.role === 'assistant') &&
        typeof item.content === 'string'
      ) {
        const trimmed = item.content.trim();
        if (trimmed.length > 0 && trimmed.length <= 2000) {
          sanitized.push({ role: item.role, content: trimmed });
        }
      }
    }

    // Ensure history starts with a user turn and ends with the latest user message
    const firstUserIdx = sanitized.findIndex((m) => m.role === 'user');
    if (firstUserIdx === -1) {
      res.status(400).json({ error: 'Please enter a message before sending.' });
      return;
    }

    const conversation = sanitized.slice(firstUserIdx);
    const latestMessage = conversation[conversation.length - 1];
    if (!latestMessage || latestMessage.role !== 'user') {
      res.status(400).json({ error: 'The latest message must be from the user.' });
      return;
    }

    if (containsSensitiveCredential(latestMessage.content)) {
      res.json({ reply: CREDENTIAL_SAFETY_REPLY });
      return;
    }

    // Scrub any prior user messages containing credentials so secrets are never sent onward
    const safeConversation = conversation.map((msg) =>
      msg.role === 'user' && containsSensitiveCredential(msg.content)
        ? { role: 'user' as const, content: '[REDACTED_CREDENTIAL]' }
        : msg
    );

    try {
      const reply = await generateSupportReply(safeConversation);
      res.json({ reply });
    } catch (error) {
      const { status, message, detail } = classifyGeminiError(error);
      console.error(`Support chat failed (status=${status}): ${detail}`);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Maplewick Support server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
