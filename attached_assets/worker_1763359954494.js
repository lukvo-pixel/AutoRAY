/**
 * worker.js
 * - Very simple worker runner that consumes jobs from the in-memory queue (provided by server.js)
 * - For demo purposes, we "generate" a model by copying assets/placeholder.glb -> models/<slug>.glb
 * - Replace the function `generateModelReal()` with your AI + Blender pipeline.
 */

const fs = require('fs');
const path = require('path');

let ctx = null;

async function startWorker(context) {
  // context: { queueAdd, queueConsume, MODELS, ASSETS, db }
  ctx = context;
  console.log('Worker started (demo). Waiting for jobs...');
  ctx.queueConsume(async (job) => {
    console.log('Worker got job:', job);
    const { slug, query } = job;
    try {
      ctx.db[slug].status = 'generating';
      // call the generator (simulated)
      await generateModelSimulated(slug, query, ctx.MODELS, ctx.ASSETS);
      // update DB
      ctx.db[slug].status = 'ready';
      ctx.db[slug].url = `/models/${slug}.glb`;
      ctx.db[slug].meta = { generated_at: new Date().toISOString(), source: 'simulated' };
      console.log('Job finished for', slug);
    } catch (err) {
      console.error('Error generating model for', slug, err);
      ctx.db[slug].status = 'failed';
      ctx.db[slug].meta = { error: err.message };
      throw err;
    }
  });
}

/**
 * Simulated generator: copies assets/placeholder.glb -> models/<slug>.glb after delay,
 * and writes a simple JSON sidecar with part names for frontend toggles (parts.json).
 *
 * In real use, replace this with:
 * - Call AI 3D generator (Luma, Kaedim, Shap-E) or your photogrammetry pipeline
 * - Use Blender to clean up and export GLB with named nodes
 * - Upload to object storage and set db[slug].url to CDN URL
 */
async function generateModelSimulated(slug, query, MODELS, ASSETS) {
  const src = path.join(ASSETS, 'placeholder.glb');
  const dest = path.join(MODELS, `${slug}.glb`);
  if (!fs.existsSync(src)) {
    throw new Error('Missing placeholder.glb in /assets. Upload a placeholder.glb to proceed.');
  }

  // simulate work
  await new Promise(r => setTimeout(r, 5000)); // 5 seconds "generation"

  // copy file
  fs.copyFileSync(src, dest);

  // create a parts sidecar with example groups (the Three.js UI will look for this)
  const parts = [
    "Exterior",
    "Interior",
    "Engine",
    "Wheels",
    "Brakes"
  ];
  fs.writeFileSync(path.join(MODELS, `${slug}.parts.json`), JSON.stringify(parts, null, 2));
}

module.exports = { startWorker };
