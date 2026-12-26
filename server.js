import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import OpenAI from 'openai';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const MODEL = process.env.OPENAI_MODEL || 'gpt-4.1-mini';

app.disable('x-powered-by');
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
      connectSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: []
    }
  }
}));
app.use(express.json({ limit: '20kb' }));
app.use('/api/chat', rateLimit({
  windowMs: 60 * 1000,
  limit: 12,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Terlalu banyak pesan. Tunggu sebentar lalu coba lagi.' }
}));

const apiKey = process.env.OPENAI_API_KEY;
const openai = apiKey ? new OpenAI({ apiKey }) : null;

app.post('/api/chat', async (req, res) => {
  if (!openai) {
    return res.status(503).json({ error: 'ASTRA AI belum dikonfigurasi. Admin perlu mengisi OPENAI_API_KEY di environment server.' });
  }

  const messages = req.body?.messages;
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > 12) {
    return res.status(400).json({ error: 'Format percakapan tidak valid.' });
  }

  const allowedRoles = new Set(['user', 'assistant']);
  const safeMessages = [];
  for (const message of messages) {
    if (!message || !allowedRoles.has(message.role) || typeof message.content !== 'string') {
      return res.status(400).json({ error: 'Pesan tidak valid.' });
    }
    const content = message.content.trim();
    if (!content || content.length > 2000) {
      return res.status(400).json({ error: 'Setiap pesan harus berisi 1–2000 karakter.' });
    }
    safeMessages.push({ role: message.role, content });
  }
  if (safeMessages[safeMessages.length - 1].role !== 'user') {
    return res.status(400).json({ error: 'Pesan terakhir harus berasal dari pengguna.' });
  }

  try {
    const result = await openai.responses.create({
      model: MODEL,
      instructions: `Kamu adalah ASTRA AI, asisten virtual resmi AS-STAR Community. Jawab dalam bahasa Indonesia secara ramah, jelas, ringkas, dan sopan. Website AS-STAR Community adalah website pribadi/komunitas yang menampilkan Project Center (tautan Minecraft, Sosmed Admin, dan Mod Apk/Game), tautan TikTok, Instagram, YouTube, jam digital, serta informasi komunitas. Jangan mengarang aturan, jadwal, anggota, atau tautan resmi yang tidak diberikan. Jika ditanya informasi yang tidak tersedia, katakan bahwa informasi tersebut belum dicantumkan di website dan arahkan pengguna menghubungi admin. Jangan meminta kata sandi, API key, alamat rumah, atau data pribadi sensitif. Tolak permintaan berbahaya secara singkat dan tawarkan alternatif aman.`,
      input: safeMessages.map(message => ({
        role: message.role,
        content: [{ type: 'input_text', text: message.content }]
      })),
      max_output_tokens: 600
    });

    const reply = (result.output_text || '').trim();
    if (!reply) return res.status(502).json({ error: 'ASTRA belum menghasilkan jawaban. Coba lagi.' });
    res.json({ reply });
  } catch (error) {
    console.error('ASTRA API error:', error?.status || error?.name || 'unknown');
    const status = error?.status === 429 ? 503 : 502;
    res.status(status).json({
      error: error?.status === 429
        ? 'Layanan AI sedang sibuk atau batas penggunaan API tercapai. Coba lagi nanti.'
        : 'ASTRA sedang mengalami gangguan. Periksa konfigurasi server atau coba lagi nanti.'
    });
  }
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', assistant: 'ASTRA AI', configured: Boolean(openai) });
});

app.use(express.static(__dirname));
app.get('*', (_req, res) => res.sendFile(path.join(__dirname, 'index.html')));

app.listen(PORT, () => {
  console.log(`AS-STAR Community berjalan di http://localhost:${PORT}`);
});
