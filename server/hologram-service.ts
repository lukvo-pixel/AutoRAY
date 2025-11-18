import type { Express } from "express";
import path from "path";
import fs from "fs";
import express from "express";

const MODELS_DIR = path.join(process.cwd(), "models");

// Pre-loaded car models stored locally - map query patterns to actual GLB filenames
const CAR_MODEL_FILES: Record<string, string> = {
  // Sports/Performance cars
  "lamborghini": "buggy_sports_car.glb",
  "ferrari": "buggy_sports_car.glb",
  "porsche": "buggy_sports_car.glb",
  "corvette": "buggy_sports_car.glb",
  "mclaren": "buggy_sports_car.glb",
  "bugatti": "buggy_sports_car.glb",
  
  // Sedans and regular cars
  "infiniti": "2012_infiniti_g37_sedan.glb",
  "g37": "2012_infiniti_g37_sedan.glb",
  "2012 infiniti": "2012_infiniti_g37_sedan.glb",
  "corolla": "2021_toyota_corolla.glb",
  "2021 toyota": "2021_toyota_corolla.glb",
  "toyota corolla": "2021_toyota_corolla.glb",
  "prius": "toyota_prius.glb",
  "toyota prius": "toyota_prius.glb",
  "rlx": "acura_rlx.glb",
  "acura rlx": "acura_rlx.glb",
  "tlx": "acura_tlx.glb",
  "acura tlx": "acura_tlx.glb",
  "mdx": "acura_mdx.glb",
  "acura mdx": "acura_mdx.glb",
  "acura": "acura_mdx.glb",
  "ilx": "acura_ilx.glb",
  "acura ilx": "acura_ilx.glb",
  "tesla": "sedan_generic.glb",
  "mercedes": "sedan_generic.glb",
  "bmw": "sedan_generic.glb",
  "audi": "sedan_generic.glb",
  "honda": "sedan_generic.glb",
  "toyota": "sedan_generic.glb",
  "nissan": "sedan_generic.glb",
  "sedan": "sedan_generic.glb",
  
  // Trucks/SUVs
  "truck": "truck.glb",
  "pickup": "truck.glb",
  "f150": "truck.glb",
  "ram": "truck.glb",
  "silverado": "truck.glb",
  
  // Default fallback
  "default": "sedan_generic.glb",
};

function findCarModelFile(query: string): string {
  const lowerQuery = query.toLowerCase();
  
  // Check for pattern matches
  for (const [pattern, filename] of Object.entries(CAR_MODEL_FILES)) {
    if (lowerQuery.includes(pattern)) {
      return filename;
    }
  }
  
  // Default to sedan
  return CAR_MODEL_FILES.default;
}

if (!fs.existsSync(MODELS_DIR)) {
  fs.mkdirSync(MODELS_DIR, { recursive: true });
}

interface ModelRecord {
  status: "queued" | "generating" | "ready" | "failed";
  url?: string;
  meta?: Record<string, any>;
  parts?: string[];
}

const modelDB: Record<string, ModelRecord> = {};
const jobQueue: Array<{ slug: string; query: string }> = [];

function normalizeQuery(query: string): string {
  return query
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .replace(/_+/g, "_");
}

async function downloadCarModel(slug: string, query: string): Promise<void> {
  const destPath = path.join(MODELS_DIR, `${slug}.glb`);
  const modelFilename = findCarModelFile(query);
  const sourcePath = path.join(MODELS_DIR, modelFilename);
  
  console.log(`Loading car model for "${query}" (${slug}) from ${modelFilename}...`);
  
  if (!fs.existsSync(sourcePath)) {
    throw new Error(`Model file ${modelFilename} not found`);
  }
  
  // Copy the pre-loaded model to the slug-specific filename
  fs.copyFileSync(sourcePath, destPath);
  
  const parts = [
    "Exterior",
    "Interior", 
    "Engine",
    "Wheels",
    "Chassis",
    "Lighting"
  ];
  fs.writeFileSync(
    path.join(MODELS_DIR, `${slug}.parts.json`),
    JSON.stringify(parts, null, 2)
  );
  
  console.log(`Car model generated for ${slug}`);
}

async function processJob(job: { slug: string; query: string }) {
  const { slug, query } = job;
  
  try {
    if (!modelDB[slug]) return;
    
    modelDB[slug].status = "generating";
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    await downloadCarModel(slug, query);
    
    modelDB[slug].status = "ready";
    modelDB[slug].url = `/models/${slug}.glb`;
    modelDB[slug].meta = { 
      generated_at: new Date().toISOString(),
      source: "simulated"
    };
    
    const partsPath = path.join(MODELS_DIR, `${slug}.parts.json`);
    if (fs.existsSync(partsPath)) {
      modelDB[slug].parts = JSON.parse(fs.readFileSync(partsPath, "utf-8"));
    }
  } catch (error) {
    console.error(`Error generating model for ${slug}:`, error);
    if (modelDB[slug]) {
      modelDB[slug].status = "failed";
      modelDB[slug].meta = { error: (error as Error).message };
    }
  }
}

async function startWorker() {
  while (true) {
    if (jobQueue.length === 0) {
      await new Promise(resolve => setTimeout(resolve, 500));
      continue;
    }
    
    const job = jobQueue.shift();
    if (job) {
      await processJob(job);
    }
  }
}

startWorker().catch(console.error);

export function hologramRoutes(app: Express) {
  app.use("/models", express.static(MODELS_DIR));

  app.post("/api/hologram/request-model", async (req, res) => {
    try {
      const { query } = req.body;
      if (!query) {
        return res.status(400).json({ error: "query required" });
      }

      const slug = normalizeQuery(query);
      const modelPath = path.join(MODELS_DIR, `${slug}.glb`);

      if (fs.existsSync(modelPath)) {
        modelDB[slug] = modelDB[slug] || {};
        modelDB[slug].status = "ready";
        modelDB[slug].url = `/models/${slug}.glb`;
        
        const partsPath = path.join(MODELS_DIR, `${slug}.parts.json`);
        if (fs.existsSync(partsPath)) {
          modelDB[slug].parts = JSON.parse(fs.readFileSync(partsPath, "utf-8"));
        }
        
        return res.json({ 
          status: "ready", 
          slug, 
          url: modelDB[slug].url,
          parts: modelDB[slug].parts 
        });
      }

      if (modelDB[slug] && (modelDB[slug].status === "queued" || modelDB[slug].status === "generating")) {
        return res.status(202).json({ status: modelDB[slug].status, slug });
      }

      modelDB[slug] = { status: "queued" };
      jobQueue.push({ slug, query });
      
      res.status(202).json({ 
        status: "queued", 
        slug, 
        message: "Generation queued. Poll /api/hologram/status/:slug" 
      });
    } catch (error) {
      console.error("Error requesting model:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/hologram/status/:slug", (req, res) => {
    const { slug } = req.params;
    const record = modelDB[slug];
    
    if (!record) {
      return res.status(404).json({ status: "not_found" });
    }
    
    res.json(record);
  });
}
