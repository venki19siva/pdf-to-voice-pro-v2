/**
 * PDF → Voice Pro v2 (Dark) - Express backend
 * Endpoints:
 *  - POST /api/extract-text   (multipart/form-data: file=PDF)
 *  - POST /api/translate      (json: { text, from='auto', to='en' })
 *  - POST /api/tts            (json: { text, lang='en', slow=false })
 * Serves frontend from /public
 */
const express = require('express');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const gTTS = require('gtts');
const translate = require('@vitalets/google-translate-api');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Multer to memory (keeps disk clean)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB
  fileFilter: (req, file, cb) => {
    const ok = /\.pdf$/i.test(file.originalname);
    cb(ok ? null : new Error('Only .pdf files are allowed'), ok);
  }
});

app.post('/api/extract-text', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const data = await pdfParse(req.file.buffer);
    const text = (data.text || '').trim();
    res.json({ pages: data.numpages || 0, text });
  } catch (err) {
    console.error('Extract error:', err);
    res.status(500).json({ error: 'Failed to extract text from PDF' });
  }
});

app.post('/api/translate', async (req, res) => {
  try {
    const { text, from = 'auto', to = 'en' } = req.body || {};
    if (!text || !text.trim()) return res.status(400).json({ error: 'No text to translate' });
    const result = await translate(text, { from, to });
    res.json({ translatedText: result.text });
  } catch (err) {
    console.error('Translate error:', err);
    res.status(500).json({ error: 'Translation failed' });
  }
});

app.post('/api/tts', async (req, res) => {
  try {
    const { text, lang = 'en', slow = false } = req.body || {};
    if (!text || !text.trim()) return res.status(400).json({ error: 'No text to speak' });

    const outDir = path.join(__dirname, 'tmp');
    if (!fs.existsSync(outDir)) fs.mkdirSync(outDir);
    const id = Math.random().toString(36).slice(2) + Date.now().toString(36);
    const outPath = path.join(outDir, `speech-${id}.mp3`);

    const tts = new gTTS(text, lang, slow);
    tts.save(outPath, function (err) {
      if (err) {
        console.error('TTS error:', err);
        return res.status(500).json({ error: 'TTS generation failed' });
      }
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Content-Disposition', `attachment; filename="speech-${id}.mp3"`);
      const stream = fs.createReadStream(outPath);
      stream.pipe(res);
      stream.on('close', () => fs.unlink(outPath, () => {}));
    });
  } catch (err) {
    console.error('TTS error:', err);
    res.status(500).json({ error: 'TTS generation failed' });
  }
});

// Fallback to SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => console.log(`✅ Server running at http://localhost:${PORT}`));
