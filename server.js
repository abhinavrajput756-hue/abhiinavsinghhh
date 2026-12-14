import express from 'express';
import nodemailer from 'nodemailer';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.set('trust proxy', 1);
app.use(express.json({ limit: '16kb' }));

app.use((err, _req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ ok: false, error: 'Invalid JSON request body.' });
  }
  if (err && err.type === 'entity.too.large') {
    return res.status(413).json({ ok: false, error: 'Request payload is too large.' });
  }
  next(err);
});

const BLOCKED_PATHS = new Set([
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/metadata.json',
  '/.env',
  '/.env.example',
]);

app.use((req, res, next) => {
  if (BLOCKED_PATHS.has(req.path) || req.path.startsWith('/node_modules')) {
    return res.status(404).end();
  }
  next();
});

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const rateLimitStore = new Map();

function checkRateLimit(ip) {
  const now = Date.now();
  if (rateLimitStore.size > 500) {
    for (const [key, timestamps] of rateLimitStore.entries()) {
      const fresh = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
      if (fresh.length === 0) rateLimitStore.delete(key);
      else rateLimitStore.set(key, fresh);
    }
  }
  const existing = (rateLimitStore.get(ip) || []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (existing.length >= RATE_LIMIT_MAX) {
    rateLimitStore.set(ip, existing);
    return false;
  }
  existing.push(now);
  rateLimitStore.set(ip, existing);
  return true;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function sanitizeHeaderValue(value) {
  return String(value).replace(/[\r\n]+/g, ' ').trim();
}

app.post('/api/contact', async (req, res) => {
  const clientIp = req.ip || req.socket?.remoteAddress || 'unknown';
  if (!checkRateLimit(clientIp)) {
    return res.status(429).json({
      ok: false,
      error: 'Too many messages sent recently. Please wait a few minutes and try again.',
    });
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const rawName = typeof body.name === 'string' ? body.name : '';
  const rawEmail = typeof body.email === 'string' ? body.email : '';
  const rawSubject = typeof body.subject === 'string' ? body.subject : '';
  const rawMessage = typeof body.message === 'string' ? body.message : '';

  const name = sanitizeHeaderValue(rawName);
  const email = sanitizeHeaderValue(rawEmail);
  const message = rawMessage.trim();
  const subject = sanitizeHeaderValue(rawSubject) || `Portfolio Message from ${name}`;

  if (!name || name.length > 120) {
    return res.status(400).json({ ok: false, error: 'Please enter a valid name (1–120 characters).' });
  }
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    return res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
  }
  if (subject.length > 180) {
    return res.status(400).json({ ok: false, error: 'Subject must be 180 characters or fewer.' });
  }
  if (!message || message.length > 600) {
    return res.status(400).json({ ok: false, error: 'Please enter a message (1–600 characters).' });
  }

  const cleanEnv = (val) => {
    const trimmed = (val || '').trim();
    if (
      (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'")) ||
      (trimmed.startsWith('<') && trimmed.endsWith('>'))
    ) {
      return trimmed.slice(1, -1).trim();
    }
    return trimmed;
  };

  const smtpHost = cleanEnv(process.env.SMTP_HOST);
  const smtpPort = Number(cleanEnv(process.env.SMTP_PORT)) || 465;
  const smtpSecureEnv = cleanEnv(process.env.SMTP_SECURE);
  const smtpSecure = smtpSecureEnv
    ? smtpSecureEnv.toLowerCase() === 'true'
    : smtpPort === 465;
  const rawSmtpUser = cleanEnv(process.env.SMTP_USER);
  const rawSmtpPass = cleanEnv(process.env.SMTP_PASS);
  const isGmailHost = /gmail\.com$|googlemail\.com$/i.test(smtpHost);
  const smtpUser =
    isGmailHost && rawSmtpUser && !rawSmtpUser.includes('@')
      ? `${rawSmtpUser}@gmail.com`
      : rawSmtpUser;
  const looksLikeFormattedAppPass = /^[a-z0-9]{4}(?:[\s\u00A0-]+[a-z0-9]{4}){3}$/i.test(rawSmtpPass);
  const smtpPass =
    isGmailHost || looksLikeFormattedAppPass
      ? rawSmtpPass.replace(/[\s\u00A0-]+/g, '')
      : rawSmtpPass;
  const recipient = cleanEnv(process.env.CONTACT_TO_EMAIL) || 'abhinavrajput756@gmail.com';

  if (!smtpHost || !smtpUser || !smtpPass) {
    return res.status(503).json({
      ok: false,
      code: 'SMTP_NOT_CONFIGURED',
      error: 'SMTP is not configured on the server yet. Set SMTP_HOST, SMTP_USER, and SMTP_PASS in your environment secrets.',
    });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });

    const safeReplyName = name.replace(/["<>]/g, '');

    await transporter.sendMail({
      from: `"Portfolio Contact" <${smtpUser}>`,
      to: recipient,
      replyTo: safeReplyName ? `"${safeReplyName}" <${email}>` : email,
      subject: `[Portfolio] ${subject}`,
      text: `New message from your portfolio contact form\n\nName: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}\n`,
    });

    return res.status(200).json({ ok: true, message: 'Message sent successfully.' });
  } catch (err) {
    if (err?.code === 'EAUTH' || err?.responseCode === 535) {
      return res.status(502).json({
        ok: false,
        code: 'SMTP_AUTH_FAILED',
        error:
          'SMTP login was rejected by the mail server. For Gmail, enable 2-Step Verification and set SMTP_PASS to a 16-character Google App Password (not your regular Gmail password) for the same SMTP_USER email.',
      });
    }

    return res.status(502).json({
      ok: false,
      code: 'SMTP_SEND_FAILED',
      error: 'Could not send email through SMTP right now. Please check your SMTP settings or use Compose in Gmail.',
    });
  }
});

app.use(express.static(__dirname, { dotfiles: 'ignore' }));

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running at http://0.0.0.0:${PORT}`);
});
