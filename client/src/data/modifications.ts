// Car Modification Hub - Comprehensive modification database

export interface Modification {
  id: string;
  name: string;
  category: "engine" | "drivetrain" | "wheels" | "brakes" | "suspension" | "aero" | "interior" | "specialty";
  difficulty: "Easy" | "Medium" | "Hard";
  performanceGain?: string;
  description: string;
  whenToInstall: string;
  pros: string[];
  cons: string[];
  costRange: { min: number; max: number };
  hpGain?: { min: number; max: number; note?: string };
  compatibleWith?: string[];
}

export const modifications: Modification[] = [
  // ENGINE PERFORMANCE MODS
  { id: "cold-air-intake", name: "Cold Air Intake", category: "engine", difficulty: "Easy", description: "Replaces stock intake with high-flow alternative for increased airflow and cooler intake temps.", whenToInstall: "First bolt-on mod, good foundation", pros: ["Improved throttle response", "Cooler air temps", "Better induction sound", "Easy DIY install"], cons: ["Minor HP gain alone (2-5 hp)", "May void warranty", "Requires tuning for full benefit"], costRange: { min: 150, max: 400 }, hpGain: { min: 2, max: 5 } },
  { id: "cat-back-exhaust", name: "Performance Exhaust (Cat-Back)", category: "engine", difficulty: "Medium", description: "Replaces restrictive cat-back section with larger diameter piping for free-flowing exhaust.", whenToInstall: "After intake and tune", pros: ["Reduces backpressure", "Better flow", "Aggressive exhaust note", "Moderate HP gain"], cons: ["Loud on highway", "May need tuning", "Could fail emissions in some areas"], costRange: { min: 300, max: 1200 }, hpGain: { min: 3, max: 10 } },
  { id: "muffler-delete", name: "Muffler Delete", category: "engine", difficulty: "Easy", description: "Removes muffler for maximum exhaust flow and aggressive sound.", whenToInstall: "Budget mod, minimal cost", pros: ["Minimal cost", "Aggressive sound", "Slight HP gain", "Easy install"], cons: ["Very loud", "Drone at cruising", "May fail noise tests"], costRange: { min: 0, max: 200 }, hpGain: { min: 2, max: 5 } },
  { id: "turbo-upgrade", name: "Turbocharger Upgrade", category: "engine", difficulty: "Hard", description: "Upgrades to larger/ball-bearing turbo for increased boost and power potential.", whenToInstall: "With engine build or high-boost setup", pros: ["Massive HP potential (30-150 hp)", "Better spool characteristics", "Reduced lag"], cons: ["Very expensive", "Needs fuel system upgrade", "Complex install", "Heat management critical"], costRange: { min: 1500, max: 8000 }, hpGain: { min: 30, max: 150, note: "Varies by setup and tune" } },
  { id: "supercharger-kit", name: "Supercharger Kit", category: "engine", difficulty: "Hard", description: "Belt-driven forced induction for instant boost and linear power delivery.", whenToInstall: "Complete bolt-on kit for compatibility", pros: ["Instant power (no lag)", "Linear power curve", "Reliable long-term", "Better for street driving"], cons: ["Parasitic drag", "Heat soak in traffic", "Reduces fuel economy", "Complex install"], costRange: { min: 2000, max: 6000 }, hpGain: { min: 40, max: 120 } },
  { id: "ecu-tune", name: "ECU Tune", category: "engine", difficulty: "Medium", description: "Custom engine mapping to optimize fuel, ignition, and boost for performance.", whenToInstall: "Foundation for all other mods", pros: ["Best bang for buck", "Unlocks mod potential", "Improved drivability", "Removes timing retard"], cons: ["Voids warranty", "Must tune after each major mod", "Stage 3 requires supporting mods"], costRange: { min: 300, max: 1500 }, hpGain: { min: 10, max: 40, note: "NA: 10-40 hp, Turbo: 40-80 hp" } },
  { id: "intercooler-upgrade", name: "Intercooler Upgrade", category: "engine", difficulty: "Medium", description: "Larger or front-mount intercooler for better charge air cooling.", whenToInstall: "With turbo/supercharger upgrades", pros: ["Cooler boost temps", "More consistent power", "Better in heat"], cons: ["High cost", "Complex install", "Minimal gains without boost"], costRange: { min: 800, max: 2500 }, hpGain: { min: 5, max: 15 } },
  { id: "fuel-injectors-pump", name: "Fuel Injectors & Pump Upgrade", category: "engine", difficulty: "Hard", description: "Larger injectors and higher-flow fuel pump to support high horsepower builds.", whenToInstall: "When fuel delivery becomes limiting", pros: ["Supports 500+ HP builds", "Consistent fueling", "Cleaner combustion"], cons: ["Expensive", "Requires tuning", "May need return line"], costRange: { min: 600, max: 2000 }, hpGain: { min: 0, max: 5, note: "Support mod, minimal direct gain" } },

  // DRIVETRAIN MODS
  { id: "short-throw-shifter", name: "Short-Throw Shifter", category: "drivetrain", difficulty: "Easy", description: "Reduces shift throw distance for faster, more engaging gear changes.", whenToInstall: "Early mod, great for driver engagement", pros: ["Faster shifts", "Sportier feel", "Budget-friendly", "Easy DIY install"], cons: ["No performance gain", "May increase shift effort", "Can be notchy"], costRange: { min: 150, max: 350 } },
  { id: "upgraded-clutch", name: "Upgraded Clutch", category: "drivetrain", difficulty: "Hard", description: "High-performance clutch with higher clamp load to handle more power.", whenToInstall: "When stock clutch slips above power threshold", pros: ["Hold more power", "Sportier engagement", "Less slippage"], cons: ["Higher effort", "Less durable daily use", "Expensive labor"], costRange: { min: 300, max: 1000 } },
  { id: "lightweight-flywheel", name: "Lightweight Flywheel", category: "drivetrain", difficulty: "Hard", description: "Reduces rotational mass for faster acceleration and rev changes.", whenToInstall: "With clutch upgrade", pros: ["Faster acceleration", "Quicker rev matching", "Better throttle response"], cons: ["Increased vibration", "Harder cold starts", "Engine damage risk if poor quality"], costRange: { min: 400, max: 1200 } },
  { id: "lsd", name: "Limited Slip Differential", category: "drivetrain", difficulty: "Hard", description: "Replaces open diff with LSD for better traction during hard acceleration.", whenToInstall: "When traction is limiting performance", pros: ["Better traction", "Improved acceleration", "Better handling on circuit"], cons: ["Complex install", "Requires tuning on road", "May wear diff faster"], costRange: { min: 1000, max: 3000 } },
  { id: "carbon-driveshaft", name: "Carbon Driveshaft", category: "drivetrain", difficulty: "Hard", description: "Carbon fiber driveshaft reduces rotational mass and weight.", whenToInstall: "Performance/weight reduction build", pros: ["Reduced rotating mass", "Lighter weight", "Better resonance"], cons: ["Expensive", "Fragile", "Minimal real-world gain"], costRange: { min: 1500, max: 4000 } },

  // WHEELS & TIRES
  { id: "performance-tires", name: "Performance Tires", category: "wheels", difficulty: "Easy", description: "Sticky performance tires with better grip and cornering capabilities.", whenToInstall: "First upgrade if on all-season", pros: ["Massive grip improvement", "Better feedback", "Transform handling", "Improved braking"], cons: ["Faster wear", "Expensive", "Noise on highway"], costRange: { min: 600, max: 1200 }, hpGain: { min: 0, max: 0, note: "No HP but transforms handling" } },
  { id: "lightweight-wheels", name: "Lightweight Forged Wheels", category: "wheels", difficulty: "Medium", description: "Forged alloy wheels reduce rotational mass and unsprung weight.", whenToInstall: "Weight reduction priority", pros: ["Reduced rotational mass", "Better acceleration", "Improved handling", "Better looks"], cons: ["Expensive", "May cost more than tires alone", "Specialty sizes hard to find"], costRange: { min: 1500, max: 4000 } },
  { id: "staggered-wheels", name: "Staggered Wheels & Tires", category: "wheels", difficulty: "Easy", description: "Wider rear setup (e.g., 18x8.5 F / 18x9.5 R) for better balance and grip.", whenToInstall: "With performance tires", pros: ["Better weight transfer", "Improved handling balance", "More aggressive stance"], cons: ["Limited tire selection", "Reduced comfort", "May affect speedometer"], costRange: { min: 800, max: 2500 } },
  { id: "wheel-spacers", name: "Wheel Spacers", category: "wheels", difficulty: "Easy", description: "Pushes wheels out for wider stance and less body roll.", whenToInstall: "Budget stance mod", pros: ["Wider stance", "Reduced body roll", "Cheap", "Easy install"], cons: ["Reduced bearing life", "Bumpy ride", "May cause vibration if poor quality"], costRange: { min: 80, max: 200 } },

  // BRAKING MODS
  { id: "bbk", name: "Big Brake Kit (BBK)", category: "brakes", difficulty: "Hard", description: "Larger rotors, calipers, and brake lines for improved stopping power and fade resistance.", whenToInstall: "Performance driving or high-speed driving", pros: ["Better stopping power", "Reduced fade", "Improved modulation", "Track-capable"], cons: ["Expensive", "Requires wheels that fit", "Heavier unsprung mass"], costRange: { min: 1200, max: 4500 } },
  { id: "performance-pads", name: "Performance Brake Pads", category: "brakes", difficulty: "Easy", description: "High-friction compound pads for better stopping and track performance.", whenToInstall: "First braking upgrade", pros: ["Increased friction", "Better bite", "Improved modulation"], cons: ["Noise and dust", "Shorter lifespan", "Requires warm-up"], costRange: { min: 150, max: 400 } },
  { id: "stainless-lines", name: "Stainless Steel Brake Lines", category: "brakes", difficulty: "Medium", description: "Replaces rubber lines with stainless steel for less brake fade.", whenToInstall: "With brake pad upgrade", pros: ["Firmer brake feel", "Less fade", "Better modulation"], cons: ["Minimal real gain", "Not worth cost alone"], costRange: { min: 200, max: 600 } },

  // SUSPENSION MODS
  { id: "lowering-springs", name: "Lowering Springs", category: "suspension", difficulty: "Medium", description: "Stiffer springs that lower ride height and improve handling balance.", whenToInstall: "Basic suspension tuning", pros: ["Improved looks", "Better handling", "Reduced body roll", "Budget-friendly"], cons: ["Harsher ride", "Potential scraping", "Uneven wear without alignment"], costRange: { min: 200, max: 500 } },
  { id: "coilovers", name: "Coilovers", category: "suspension", difficulty: "Hard", description: "Adjustable dampers and springs for complete suspension tuning.", whenToInstall: "Serious handling enthusiasts", pros: ["Full adjustability", "Improved handling", "Ride height control", "Track-capable"], cons: ["Expensive", "Learning curve", "Requires tuning", "Can damage car if bad setup"], costRange: { min: 600, max: 3000 } },
  { id: "air-suspension", name: "Air Suspension", category: "suspension", difficulty: "Hard", description: "Pneumatic suspension for adjustable ride height and stiffness.", whenToInstall: "Premium build with budget", pros: ["Adjustable height", "Auto-leveling", "Track and comfort modes"], cons: ["Very expensive", "Complex install", "Reliability questions"], costRange: { min: 2000, max: 6000 } },
  { id: "sway-bars", name: "Sway Bar Upgrade", category: "suspension", difficulty: "Medium", description: "Stiffer sway bars reduce body roll and improve cornering.", whenToInstall: "Handling improvement priority", pros: ["Reduced body roll", "Better balance", "Improved feel"], cons: ["Harsher ride", "Increased understeer if unbalanced"], costRange: { min: 300, max: 800 } },
  { id: "camber-kits", name: "Camber Kits", category: "suspension", difficulty: "Hard", description: "Adjustable camber plates and arms for fine-tuned corner balancing.", whenToInstall: "Advanced track setups", pros: ["Maximum grip potential", "Adjustable geometry", "Track optimization"], cons: ["Very expensive", "Requires expertise", "Voids warranty"], costRange: { min: 1000, max: 3500 } },

  // AERODYNAMICS
  { id: "front-splitter", name: "Front Splitter", category: "aero", difficulty: "Medium", description: "Reduces air pressure under front bumper to increase downforce.", whenToInstall: "With aero package", pros: ["Front downforce", "Improved grip", "Modern look"], cons: ["Risk of damage", "May require adjustment"], costRange: { min: 300, max: 1000 } },
  { id: "rear-diffuser", name: "Rear Diffuser", category: "aero", difficulty: "Hard", description: "Expands airflow under rear bumper for increased downforce.", whenToInstall: "Aero package completion", pros: ["Rear downforce", "Improved high-speed grip", "Modern look"], cons: ["Expensive", "Complex install", "May increase drag"], costRange: { min: 500, max: 2000 } },
  { id: "side-skirts", name: "Side Skirts", category: "aero", difficulty: "Medium", description: "Closes off underside to reduce turbulent airflow.", whenToInstall: "Aero package", pros: ["Reduced drag", "Smoother underflow", "Aggressive look"], cons: ["Risk of damage", "Expensive", "May need replacement"], costRange: { min: 400, max: 1200 } },
  { id: "wing", name: "Ducktail or GT Wing", category: "aero", difficulty: "Medium", description: "Rear wing for additional downforce and stability.", whenToInstall: "Track or drag build", pros: ["Significant downforce", "High-speed stability", "Aggressive look"], cons: ["Increases drag", "Can look tacky", "May fail emissions"], costRange: { min: 400, max: 2000 } },
  { id: "widebody", name: "Widebody Kit", category: "aero", difficulty: "Hard", description: "Extended fenders and body panels to accommodate wider wheels.", whenToInstall: "Ultimate stance build", pros: ["Aggressive look", "Accommodate wider setup", "Full custom feel"], cons: ["Expensive", "Complex paint/install", "Potential fitment issues"], costRange: { min: 2000, max: 8000 } },

  // INTERIOR & DIGITAL
  { id: "racing-seats", name: "Racing Seats", category: "interior", difficulty: "Medium", description: "Lightweight racing seats with lateral support for performance driving.", whenToInstall: "Build priority mod", pros: ["Better support", "Lighter weight", "Aggressive look"], cons: ["Comfort compromise", "Expensive", "Discomfort on long drives"], costRange: { min: 1000, max: 3500 } },
  { id: "roll-cage", name: "Roll Cage", category: "interior", difficulty: "Hard", description: "Structural cage for crash protection and chassis stiffening.", whenToInstall: "Track safety priority", pros: ["Safety enhancement", "Chassis stiffness", "Required for racing"], cons: ["Very expensive", "Requires welding", "Limits practicality"], costRange: { min: 2000, max: 6000 } },
  { id: "digital-gauges", name: "Digital Gauges & Heads-Up Display", category: "interior", difficulty: "Medium", description: "Replaces analog gauges with digital display for modern look and more info.", whenToInstall: "Tech upgrade priority", pros: ["Modern look", "More information", "Customizable displays"], cons: ["Expensive", "Reliability questions", "May void warranty"], costRange: { min: 500, max: 2500 } },
  { id: "ambient-lighting", name: "Ambient Lighting", category: "interior", difficulty: "Easy", description: "LED ambient lighting for mood and visual customization.", whenToInstall: "Interior personalization", pros: ["Modern look", "Mood customization", "Cheap and easy"], cons: ["Minimal function", "May drain battery"], costRange: { min: 50, max: 300 } },

  // SPECIALTY MODS
  { id: "engine-swap", name: "Engine Swap", category: "specialty", difficulty: "Hard", description: "Complete engine replacement for massive power gains (LS, K-Series, 2JZ, etc.).", whenToInstall: "Ultimate power goal", pros: ["Massive HP potential (200-500+)", "Proven platforms", "Infinite customization"], cons: ["Extremely expensive", "Complex install", "Emissions/legal issues", "Reliability questions"], costRange: { min: 5000, max: 20000 }, hpGain: { min: 200, max: 500 } },
  { id: "e85-conversion", name: "E85 Fuel Conversion", category: "specialty", difficulty: "Medium", description: "Tune for and run ethanol fuel (E85) for increased octane and power.", whenToInstall: "With tune on turbo/supercharged car", pros: ["Increased power (10-40 hp)", "Cost-effective", "Cleaner emissions"], cons: ["Requires fuel system upgrade", "Lower fuel economy", "May not be available locally"], costRange: { min: 400, max: 1200 }, hpGain: { min: 10, max: 40 } },
  { id: "weight-reduction", name: "Weight Reduction", category: "specialty", difficulty: "Medium", description: "Removes unnecessary weight (seat delete, carbon hood, sound deadening removal).", whenToInstall: "Performance optimization", pros: ["Better power-to-weight", "Improved handling", "Lower emissions"], cons: ["Reduced practicality", "Interior damage", "Warranty voids"], costRange: { min: 300, max: 2000 } },
  { id: "built-internals", name: "Built Engine Internals", category: "specialty", difficulty: "Hard", description: "Upgraded pistons, rods, crank for high-boost reliability.", whenToInstall: "1000+ HP builds", pros: ["Support extreme power", "Reliability at high boost", "Custom options"], cons: ["Extremely expensive", "Requires full rebuild"], costRange: { min: 3000, max: 10000 } },
];

export const modCategories = [
  { id: "engine", name: "Engine Performance Mods", icon: "Zap", description: "Power, responsiveness, and engine efficiency upgrades" },
  { id: "drivetrain", name: "Drivetrain Mods", icon: "Gauge", description: "Clutch, differential, and power transfer improvements" },
  { id: "wheels", name: "Wheels & Tires", icon: "Circle", description: "Grip, handling, and appearance enhancements" },
  { id: "brakes", name: "Braking Mods", icon: "Square", description: "Stopping power and brake fade resistance" },
  { id: "suspension", name: "Suspension Mods", icon: "Activity", description: "Handling, ride height, and cornering capability" },
  { id: "aero", name: "Aerodynamics & Exterior", icon: "Wind", description: "Downforce, drag reduction, and aggressive styling" },
  { id: "interior", name: "Interior & Digital Mods", icon: "Monitor", description: "Comfort, safety, and tech upgrades" },
  { id: "specialty", name: "Specialty Mods", icon: "Cpu", description: "Engine swaps, weight reduction, and extreme builds" },
];

export const comparisons = [
  {
    id: "turbo-vs-supercharger",
    title: "Turbocharger vs Supercharger",
    items: [
      {
        name: "Turbocharger",
        pros: ["More power potential", "Better efficiency", "Smaller package", "Lower cost (usually)"],
        cons: ["Turbo lag", "Heat management needed", "More complex install"],
        price: "$1500-$8000",
        performanceImpact: "+30-150 HP",
      },
      {
        name: "Supercharger",
        pros: ["Instant response", "No lag", "Simpler install", "More linear power"],
        cons: ["Parasitic drag loss", "Heat soak in traffic", "Higher cost", "Lower peak power"],
        price: "$2000-$6000",
        performanceImpact: "+40-120 HP",
      },
    ],
  },
  {
    id: "coilovers-vs-springs",
    title: "Coilovers vs Lowering Springs",
    items: [
      {
        name: "Coilovers",
        pros: ["Full adjustability", "Track capable", "Ride height control", "Fine tuning possible"],
        cons: ["Very expensive", "Learning curve", "Complex install"],
        price: "$600-$3000",
        performanceImpact: "Best handling",
      },
      {
        name: "Lowering Springs",
        pros: ["Budget friendly", "Easy install", "Better looks", "Improved handling"],
        cons: ["Harsh ride", "Limited adjustment", "One-size-fits-all"],
        price: "$200-$500",
        performanceImpact: "Good handling",
      },
    ],
  },
  {
    id: "bbk-vs-stock",
    title: "Big Brake Kit vs Stock Brakes",
    items: [
      {
        name: "Big Brake Kit",
        pros: ["Better stopping power", "Fade resistance", "Track capable", "Improved feel"],
        cons: ["Expensive", "Heavier wheels needed", "High maintenance"],
        price: "$1200-$4500",
        performanceImpact: "Best stopping",
      },
      {
        name: "Stock Brakes",
        pros: ["Inexpensive", "Simple", "Reliable", "Good daily driving"],
        cons: ["Limited performance", "Fade under stress", "Not track-suitable"],
        price: "$0",
        performanceImpact: "Basic stopping",
      },
    ],
  },
];

export function getModsByCategory(category: string): Modification[] {
  return modifications.filter(m => m.category === category);
}

export function calculateHPGain(selectedMods: string[]): { total: number; breakdown: Record<string, number>; riskLevel: string } {
  const breakdown: Record<string, number> = {};
  let total = 0;

  selectedMods.forEach(modId => {
    const mod = modifications.find(m => m.id === modId);
    if (mod?.hpGain) {
      const gain = Math.round((mod.hpGain.min + mod.hpGain.max) / 2);
      breakdown[mod.name] = gain;
      total += gain;
    }
  });

  let riskLevel = "Low";
  if (total > 80 && total <= 150) riskLevel = "Moderate";
  else if (total > 150) riskLevel = "High";

  return { total, breakdown, riskLevel };
}
