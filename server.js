const http = require('http');
const fs = require('fs');
const path = require('path');

let MsEdgeTTS = null;
let OUTPUT_FORMAT = null;
try {
  ({ MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts'));
} catch (_) {
  console.warn('msedge-tts not installed; /api/tts will fall back to browser TTS.');
}

// In-memory LRU cache for Neural TTS audio buffers (up to 300 entries)
const TTS_CACHE = new Map();
const TTS_CACHE_MAX = 300;
const TTS_VOICES = {
  us: 'en-US-AriaNeural',
  uk: 'en-GB-SoniaNeural'
};

function synthesizeNeuralTTS(text, accent = 'us') {
  return new Promise(async (resolve, reject) => {
    if (!MsEdgeTTS || !OUTPUT_FORMAT) {
      return reject(new Error('msedge-tts unavailable'));
    }
    const voice = TTS_VOICES[accent] || TTS_VOICES.us;
    const cacheKey = `${voice}|${text}`;
    if (TTS_CACHE.has(cacheKey)) {
      return resolve(TTS_CACHE.get(cacheKey));
    }

    const tts = new MsEdgeTTS();
    try {
      await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      const { audioStream } = tts.toStream(text);
      const chunks = [];
      audioStream.on('data', (chunk) => chunks.push(chunk));
      audioStream.on('end', () => {
        tts.close();
        const buffer = Buffer.concat(chunks);
        if (TTS_CACHE.size >= TTS_CACHE_MAX) {
          const firstKey = TTS_CACHE.keys().next().value;
          TTS_CACHE.delete(firstKey);
        }
        TTS_CACHE.set(cacheKey, buffer);
        resolve(buffer);
      });
      audioStream.on('error', (err) => {
        tts.close();
        reject(err);
      });
    } catch (err) {
      try { tts.close(); } catch (_) {}
      reject(err);
    }
  });
}

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = __dirname;
const TOPICS_FILE = path.join(__dirname, 'topics.json');

// MIME types dictionary for static files
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};


// Helper to read topics database
function readTopicsDB() {
  try {
    if (!fs.existsSync(TOPICS_FILE)) {
      fs.writeFileSync(TOPICS_FILE, JSON.stringify([]));
      return [];
    }
    const data = fs.readFileSync(TOPICS_FILE, 'utf8');
    return JSON.parse(data || '[]');
  } catch (err) {
    console.error('Error reading topics database:', err);
    return [];
  }
}

// Helper to write topics database
function writeTopicsDB(data) {
  try {
    fs.writeFileSync(TOPICS_FILE, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Error writing topics database:', err);
    return false;
  }
}

// Helper to read request body
function getRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(body || '{}'));
      } catch (e) {
        console.error('JSON parse error:', e);
        reject(e);
      }
    });
    req.on('error', err => reject(err));
  });
}

// Main Request Handler
const server = http.createServer(async (req, res) => {
  const urlPath = req.url;
  const method = req.method;

  console.log(`${method} ${urlPath}`);

  // 0. NEURAL TTS API ROUTE (GET /api/tts?text=...&accent=us|uk)
  if (method === 'GET' && urlPath.startsWith('/api/tts')) {
    try {
      const parsed = new URL(urlPath, `http://localhost:${PORT}`);
      const rawText = (parsed.searchParams.get('text') || '').trim();
      const accent = (parsed.searchParams.get('accent') || 'us').toLowerCase() === 'uk' ? 'uk' : 'us';

      if (!rawText) {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json');
        return res.end(JSON.stringify({ error: 'Missing text parameter' }));
      }

      const safeText = rawText.slice(0, 600);
      const mp3Buffer = await synthesizeNeuralTTS(safeText, accent);
      res.statusCode = 200;
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Content-Length', mp3Buffer.length);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.end(mp3Buffer);
    } catch (err) {
      console.error('Neural TTS error:', err.message);
      res.statusCode = 503;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: 'Neural TTS unavailable' }));
    }
  }

  // 1. TOPICS API ROUTES
  if (urlPath.startsWith('/api/topics')) {
    res.setHeader('Content-Type', 'application/json');

    // Parse sub-paths: /api/topics, /api/topics/:id, /api/topics/:id/sentences, /api/topics/:id/sentences/:sid, etc.
    const cleanUrl = urlPath.split('?')[0];
    const parts = cleanUrl.split('/').filter(Boolean); // ['api', 'topics', ...]

    // GET /api/topics
    if (method === 'GET' && parts.length === 2) {
      const db = readTopicsDB();
      res.statusCode = 200;
      return res.end(JSON.stringify(db));
    }

    // POST /api/topics
    if (method === 'POST' && parts.length === 2) {
      try {
        const body = await getRequestBody(req);
        if (!body.name) {
          res.statusCode = 400;
          return res.end(JSON.stringify({ error: 'Topic name is required' }));
        }

        const db = readTopicsDB();
        const newTopic = {
          id: body.id || ('topic_' + Date.now()),
          name: body.name.trim(),
          description: (body.description || '').trim(),
          icon: (body.icon || 'folder').trim(),
          color: (body.color || '#6366f1').trim(),
          sentences: Array.isArray(body.sentences) ? body.sentences : [],
          words: Array.isArray(body.words) ? body.words : [],
          createdAt: new Date().toISOString()
        };

        db.push(newTopic);
        if (writeTopicsDB(db)) {
          res.statusCode = 201;
          return res.end(JSON.stringify(newTopic));
        } else {
          res.statusCode = 500;
          return res.end(JSON.stringify({ error: 'Could not save topic to database' }));
        }
      } catch (err) {
        res.statusCode = 400;
        return res.end(JSON.stringify({ error: 'Invalid JSON payload' }));
      }
    }

    // PUT /api/topics/:id
    if (method === 'PUT' && parts.length === 3) {
      const topicId = parts[2];
      try {
        const body = await getRequestBody(req);
        const db = readTopicsDB();
        const idx = db.findIndex(t => t.id === topicId);
        if (idx === -1) {
          res.statusCode = 404;
          return res.end(JSON.stringify({ error: 'Topic not found' }));
        }

        db[idx] = {
          ...db[idx],
          name: body.name ? body.name.trim() : db[idx].name,
          description: body.description !== undefined ? body.description.trim() : db[idx].description,
          icon: body.icon || db[idx].icon,
          color: body.color || db[idx].color,
          sentences: Array.isArray(body.sentences) ? body.sentences : db[idx].sentences,
          words: Array.isArray(body.words) ? body.words : db[idx].words,
          updatedAt: new Date().toISOString()
        };

        if (writeTopicsDB(db)) {
          res.statusCode = 200;
          return res.end(JSON.stringify(db[idx]));
        } else {
          res.statusCode = 500;
          return res.end(JSON.stringify({ error: 'Could not update topic' }));
        }
      } catch (err) {
        res.statusCode = 400;
        return res.end(JSON.stringify({ error: 'Invalid JSON payload' }));
      }
    }

    // DELETE /api/topics/:id
    if (method === 'DELETE' && parts.length === 3) {
      const topicId = parts[2];
      const db = readTopicsDB();
      const filtered = db.filter(t => t.id !== topicId);
      if (filtered.length === db.length) {
        res.statusCode = 404;
        return res.end(JSON.stringify({ error: 'Topic not found' }));
      }
      if (writeTopicsDB(filtered)) {
        res.statusCode = 200;
        return res.end(JSON.stringify({ success: true, message: 'Topic deleted successfully' }));
      } else {
        res.statusCode = 500;
        return res.end(JSON.stringify({ error: 'Could not delete topic' }));
      }
    }

    // DELETE /api/topics/:id/sentences/:sentId
    if (method === 'DELETE' && parts.length === 5 && parts[3] === 'sentences') {
      const topicId = parts[2];
      const sentId = parts[4];
      const db = readTopicsDB();
      const topic = db.find(t => t.id === topicId);
      if (!topic || !Array.isArray(topic.sentences)) {
        res.statusCode = 404;
        return res.end(JSON.stringify({ error: 'Topic not found' }));
      }

      const filtered = topic.sentences.filter(s => s.id !== sentId);
      if (filtered.length === topic.sentences.length) {
        res.statusCode = 404;
        return res.end(JSON.stringify({ error: 'Sentence not found' }));
      }

      topic.sentences = filtered;
      if (writeTopicsDB(db)) {
        res.statusCode = 200;
        return res.end(JSON.stringify({ success: true, message: 'Sentence deleted' }));
      } else {
        res.statusCode = 500;
        return res.end(JSON.stringify({ error: 'Could not delete sentence' }));
      }
    }

    // DELETE /api/topics/:id/words/:wordId
    if (method === 'DELETE' && parts.length === 5 && parts[3] === 'words') {
      const topicId = parts[2];
      const wordId = parts[4];
      const db = readTopicsDB();
      const topic = db.find(t => t.id === topicId);
      if (!topic || !Array.isArray(topic.words)) {
        res.statusCode = 404;
        return res.end(JSON.stringify({ error: 'Topic not found' }));
      }

      const filtered = topic.words.filter(w => w.id !== wordId);
      if (filtered.length === topic.words.length) {
        res.statusCode = 404;
        return res.end(JSON.stringify({ error: 'Word not found' }));
      }

      topic.words = filtered;
      if (writeTopicsDB(db)) {
        res.statusCode = 200;
        return res.end(JSON.stringify({ success: true, message: 'Word deleted' }));
      } else {
        res.statusCode = 500;
        return res.end(JSON.stringify({ error: 'Could not delete word' }));
      }
    }

    res.statusCode = 404;
    return res.end(JSON.stringify({ error: 'Topics endpoint not found' }));
  }

  // 2. STATIC FILES
  const ALLOWED_STATIC_FILES = [
    'index.html',
    'style.css',
    'sakuga-theme.css',
    'app.js',
    'supabase-sync.js',
    'favicon.svg',
    'videos.json',
    'IPA.jpg',
    'sakuga-vfx/button.js',
    'sakuga-vfx/tabs.js',
    'sakuga-vfx/checkbox.js',
    'sakuga-vfx/input.js',
    'sakuga-vfx/toast.js',
    'sakuga-vfx/tooltip.js',
    'sakuga-vfx/toggle.js'
  ];

  const cleanStaticUrl = urlPath.split('?')[0];
  const relativePath = cleanStaticUrl === '/' ? 'index.html' : cleanStaticUrl.substring(1);
  const isAllowedSakugaFile = /^sakuga-vfx\/[a-z0-9-]+\.js$/i.test(relativePath);
  if (!ALLOWED_STATIC_FILES.includes(relativePath) && !isAllowedSakugaFile) {
    res.statusCode = 403;
    res.setHeader('Content-Type', 'text/plain');
    return res.end('Access Forbidden');
  }

  const filePath = path.join(PUBLIC_DIR, relativePath);

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      // Return 404 for missing static files
      res.statusCode = 404;
      res.setHeader('Content-Type', 'text/html');
      return res.end('<h1>404 Not Found</h1><p>The requested file does not exist.</p>');
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.statusCode = 200;
    res.setHeader('Content-Type', contentType);

    const stream = fs.createReadStream(filePath);
    stream.on('error', (streamErr) => {
      console.error('Stream error:', streamErr);
      if (!res.headersSent) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'text/plain');
        res.end('Internal Server Error');
      }
    });
    stream.pipe(res);
  });
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.log(`Port ${PORT} is in use. Trying port ${Number(PORT) + 1}...`);
    server.listen(Number(PORT) + 1, () => {
      console.log(`Server is running at http://localhost:${Number(PORT) + 1}`);
    });
  } else {
    console.error('Server error:', err);
  }
});

server.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
