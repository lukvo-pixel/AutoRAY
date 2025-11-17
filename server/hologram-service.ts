import type { Express } from "express";
import path from "path";
import fs from "fs";
import express from "express";

const MODELS_DIR = path.join(process.cwd(), "models");

// Car model mapping - using free GLB models from various CDN sources
const CAR_MODEL_URLS: Record<string, string> = {
  // Fallback generic car models from Khronos and other free sources
  "default_car": "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/ToyCar/glTF-Binary/ToyCar.glb",
  "generic_sedan": "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/ToyCar/glTF-Binary/ToyCar.glb",
  
  // Popular car searches
  "tesla": "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/ToyCar/glTF-Binary/ToyCar.glb",
  "lamborghini": "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/ToyCar/glTF-Binary/ToyCar.glb",
  "ferrari": "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/ToyCar/glTF-Binary/ToyCar.glb",
  "porsche": "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/ToyCar/glTF-Binary/ToyCar.glb",
  "mercedes": "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/ToyCar/glTF-Binary/ToyCar.glb",
  "bmw": "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/ToyCar/glTF-Binary/ToyCar.glb",
  "audi": "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/ToyCar/glTF-Binary/ToyCar.glb",
  "infiniti": "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/ToyCar/glTF-Binary/ToyCar.glb",
  "honda": "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/ToyCar/glTF-Binary/ToyCar.glb",
  "toyota": "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/ToyCar/glTF-Binary/ToyCar.glb",
  "nissan": "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/ToyCar/glTF-Binary/ToyCar.glb",
};

function findCarModelUrl(query: string): string {
  const lowerQuery = query.toLowerCase();
  
  // Check for brand matches
  for (const [brand, url] of Object.entries(CAR_MODEL_URLS)) {
    if (lowerQuery.includes(brand)) {
      return url;
    }
  }
  
  // Default to generic car
  return CAR_MODEL_URLS.default_car;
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
  const modelUrl = findCarModelUrl(query);
  
  console.log(`Downloading car model for "${query}" (${slug}) from ${modelUrl}...`);
  const response = await fetch(modelUrl);
  if (!response.ok) {
    throw new Error(`Failed to download model: ${response.statusText}`);
  }
  
  const buffer = await response.arrayBuffer();
  fs.writeFileSync(destPath, Buffer.from(buffer));
  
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
