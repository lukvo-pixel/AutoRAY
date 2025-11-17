/**
 * server.js
 * - Serves frontend (public/)
 * - API: POST /api/request-model  { query: "2012 Infiniti G37 sedan" }
 * - API: GET  /api/status/:slug     -> { status, url? }
 * - Simple in-memory job queue (no Redis) consumed by worker.js
 *
 * Note: worker.js expects these exports from this file when run in same process:
 *   queueAdd(job), queueConsume(processor)
 *
 * For Replit we will run server.js (which also starts a local worker consumer).
 */

const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { nanoid } = require('nanoid');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const PUBLIC = path.join(__dirname, 'public');
const MODELS = path.join(__dirname, 'models');
const ASSETS = path.join(__dirname, 'assets');

// ensure folders exist
if (!fs.existsSync(MODELS)) fs.mkdirSync(MODELS);
if (!fs.existsSync(ASSETS)) fs.mkdirSync(ASSETS);

// Simple in-memory model DB: { slug -> { status, url, meta } }
const db = {};

// Simple in-memory queue
const jobQueue = [];

// export minimal queue API for worker.js if needed
function queueAdd(job) {
  jobQueue.push(job);
}
function queueConsume(processor) {
  // very simple loop
  (async function loop() {
    while (true) {
      if (jobQueue.length === 0) {
        await new Promise(r => setTimeout(r, 500));
        continue;
      }
      const job = jobQueue.shift();
      try {
        await processor(job);
      } catch (err) {
        console.error('Job error', err);
        if (job.slug && db[job.slug]) db[job.slug].status = 'failed';
      }
    }
  })();
}

app.use(express.static(PUBLIC));

// upload endpoint (admin) to upload a real GLB for a slug
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, MODELS),
  filename: (req, file, cb) => cb(null, req.params.slug + '.glb')
});
const upload = multer({ storage });

// Admin: upload a real model to replace placeholder
app.post('/admin/upload/:slug', upload.single('model'), (req, res) => {
  const slug = req.params.slug;
  // mark ready
  db[slug] = { status: 'ready', url: `/models/${slug}.glb`, meta: { uploaded: true } };
  res.json({ ok: true, slug, url: db[slug].url });
});

// Request a model (user flow)
function normalizeQuery(q) {
  return q.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g,'').replace(/_+/g,'_');
}

app.post('/api/request-model', (req, res) => {
  const query = req.body.query;
  if (!query) return res.status(400).json({ error: 'query required' });

  const slug = normalizeQuery(query);
  // if exists and ready
  const modelPath = path.join(MODELS, `${slug}.glb`);
  if (fs.existsSync(modelPath)) {
    db[slug] = db[slug] || {};
    db[slug].status = 'ready';
    db[slug].url = `/models/${slug}.glb`;
    return res.json({ status: 'ready', slug, url: db[slug].url });
  }

  // if queued/generating
  if (db[slug] && (db[slug].status === 'queued' || db[slug].status === 'generating')) {
    return res.status(202).json({ status: db[slug].status, slug });
  }

  // enqueue generation job
  db[slug] = { status: 'queued' };
  queueAdd({ slug, query });
  res.status(202).json({ status: 'queued', slug, message: 'Generation has been queued. Poll /api/status/:slug' });
});

// status endpoint
app.get('/api/status/:slug', (req, res) => {
  const slug = req.params.slug;
  const record = db[slug];
  if (!record) return res.status(404).json({ status: 'not_found' });
  res.json(record);
});

// serve models statically
app.use('/models', express.static(MODELS));

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
  // start worker consumer from worker.js by requiring it
  const worker = require('./worker');
  worker.startWorker({ queueAdd, queueConsume, MODELS, ASSETS, db });
});

module.exports = { queueAdd, queueConsume, db, MODELS, ASSETS };
