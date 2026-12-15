import express from 'express';
import nodemailer from 'nodemailer';
import fs from 'fs/promises';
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
  if (
    BLOCKED_PATHS.has(req.path) ||
    req.path.startsWith('/node_modules') ||
    req.path.startsWith('/data')
  ) {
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

  const saveBackup = async (deliveryMode) => {
    try {
      const dataDir = path.join(__dirname, 'data');
      await fs.mkdir(dataDir, { recursive: true });
      const record = JSON.stringify({
        timestamp: new Date().toISOString(),
        delivery: deliveryMode,
        name,
        email,
        subject,
        message,
      });
      await fs.appendFile(path.join(dataDir, 'messages.jsonl'), `${record}\n`, 'utf8');
      return true;
    } catch {
      return false;
    }
  };

  const relayViaFormSubmit = async () => {
    try {
      const fsRes = await fetch(
        `https://formsubmit.co/ajax/${encodeURIComponent(recipient)}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Origin: 'https://abhinavrajput756-hue.github.io',
            Referer: 'https://abhinavrajput756-hue.github.io/abhiinavsinghhh/',
            'User-Agent': 'Mozilla/5.0 (compatible; AbhinavPortfolio/1.0)',
          },
          body: JSON.stringify({
            name,
            email,
            _replyto: email,
            _subject: `[Portfolio] ${subject}`,
            message,
            _captcha: 'false',
            _template: 'table',
          }),
          signal: AbortSignal.timeout(12000),
        }
      );

      const fsData = await fsRes.json().catch(() => ({}));
      const okFlag = fsData.success === true || fsData.success === 'true';
      if (fsRes.ok && okFlag) {
        return { delivered: true, activationPending: false };
      }

      const fsMsg = String(fsData.message || '');
      if (/activat/i.test(fsMsg)) {
        return { delivered: false, activationPending: true, detail: fsMsg };
      }
      return { delivered: false, activationPending: false, detail: fsMsg };
    } catch {
      return { delivered: false, activationPending: false };
    }
  };

  // 1. Try SMTP first if credentials are present
  if (smtpHost && smtpUser && smtpPass) {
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

      return res.status(200).json({
        ok: true,
        delivery: 'smtp',
        message: 'Message sent! Thanks for reaching out — I will reply within 24–48 hours.',
      });
    } catch {
      // Fall through cleanly to the automatic FormSubmit email relay below
    }
  }

  // 2. Automatic server-side FormSubmit email relay (no SMTP password required)
  const fsResult = await relayViaFormSubmit();
  if (fsResult.delivered) {
    return res.status(200).json({
      ok: true,
      delivery: 'formsubmit',
      message: 'Message sent! Thanks for reaching out — I will reply within 24–48 hours.',
    });
  }

  // 3. Preserve the message safely so nothing is lost while activation completes
  const backedUp = await saveBackup(fsResult.activationPending ? 'activation_pending' : 'backup');

  if (fsResult.activationPending) {
    return res.status(202).json({
      ok: true,
      delivery: 'activation_pending',
      message:
        'Message received! One-time email activation was just sent to abhinavrajput756@gmail.com — click "Activate Form" in that email so future submissions arrive directly in your inbox.',
    });
  }

  if (backedUp) {
    return res.status(202).json({
      ok: true,
      delivery: 'saved_backup',
      message:
        'Message saved! Direct email relay is temporarily busy — feel free to also tap "Compose in Gmail" if urgent.',
    });
  }

  return res.status(502).json({
    ok: false,
    code: 'DELIVERY_FAILED',
    error: 'Could not deliver your message right now. Please tap "Compose in Gmail" or copy abhinavrajput756@gmail.com.',
  });
});

const noCacheStaticOptions = {
  dotfiles: 'ignore',
  etag: false,
  lastModified: false,
  setHeaders(res, filePath) {
    if (/\.(html|css|js)$/i.test(filePath)) {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    }
  },
};

app.use(express.static(path.join(__dirname, 'public'), { dotfiles: 'ignore' }));
app.use(express.static(__dirname, noCacheStaticOptions));

app.get('*', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running at http://0.0.0.0:${PORT}`);
});
