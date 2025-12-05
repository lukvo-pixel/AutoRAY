// Car Modification Hub - Comprehensive modification database

export interface Modification {
  id: string;
  name: string;
  category: "engine" | "drivetrain" | "wheels" | "brakes" | "suspension" | "aero" | "interior" | "specialty" | "cosmetic";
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
  { id: "cold-air-intake", name: "Cold Air Intake", category: "engine", difficulty: "Easy", description: "WHY: Enthusiasts install CAIs to increase airflow and engine sound. WHAT: Pulls in cooler, denser outside air instead of hot engine bay air. HOW: Slight horsepower increase (2-5 hp), sharper throttle response, better induction sound.", whenToInstall: "First bolt-on mod, good foundation", pros: ["Improved throttle response", "Cooler air temps", "Better induction sound", "Easy DIY install"], cons: ["Minor HP gain alone (2-5 hp)", "May void warranty", "Requires tuning for full benefit"], costRange: { min: 150, max: 400 }, hpGain: { min: 2, max: 5 } },
  { id: "cat-back-exhaust", name: "Performance Exhaust", category: "engine", difficulty: "Medium", description: "WHY: Better sound and improved exhaust flow. WHAT: Reduces exhaust restriction and backpressure with larger diameter piping. HOW: Louder, deeper tone; 3-10 hp gain and better power delivery.", whenToInstall: "After intake and tune", pros: ["Reduces backpressure", "Better flow", "Aggressive exhaust note", "Moderate HP gain"], cons: ["Loud on highway", "May need tuning", "Could fail emissions in some areas"], costRange: { min: 300, max: 1200 }, hpGain: { min: 3, max: 10 } },
  { id: "muffler-delete", name: "Muffler Delete", category: "engine", difficulty: "Easy", description: "WHY: Maximum exhaust flow and aggressive sound on a budget. WHAT: Removes muffler for unrestricted exhaust exit. HOW: Maximum exhaust tone, slight HP gain (2-5 hp), aggressive sound character.", whenToInstall: "Budget mod, minimal cost", pros: ["Minimal cost", "Aggressive sound", "Slight HP gain", "Easy install"], cons: ["Very loud", "Drone at cruising", "May fail noise tests"], costRange: { min: 0, max: 200 }, hpGain: { min: 2, max: 5 } },
  { id: "turbo-upgrade", name: "Turbocharger Kits", category: "engine", difficulty: "Hard", description: "WHY: Dramatic horsepower increase with forced induction. WHAT: Compresses intake air using exhaust-driven turbine. HOW: +40-150+ hp depending on setup, massive power potential with proper tuning.", whenToInstall: "With engine build or high-boost setup", pros: ["Massive HP potential (30-150 hp)", "Better spool characteristics", "Reduced lag"], cons: ["Very expensive", "Needs fuel system upgrade", "Complex install", "Heat management critical"], costRange: { min: 1500, max: 8000 }, hpGain: { min: 30, max: 150, note: "Varies by setup and tune" } },
  { id: "supercharger-kit", name: "Supercharger Kits", category: "engine", difficulty: "Hard", description: "WHY: Instant power with no turbo lag. WHAT: Uses belt-driven compressor to force more air into engine. HOW: Strong low-end torque and linear power gains, +40-120 hp with consistent boost delivery.", whenToInstall: "Complete bolt-on kit for compatibility", pros: ["Instant power (no lag)", "Linear power curve", "Reliable long-term", "Better for street driving"], cons: ["Parasitic drag", "Heat soak in traffic", "Reduces fuel economy", "Complex install"], costRange: { min: 2000, max: 6000 }, hpGain: { min: 40, max: 120 } },
  { id: "ecu-tune", name: "ECU Tune (Stage 1–3)", category: "engine", difficulty: "Medium", description: "WHY: Unlocks engine performance without hardware changes. WHAT: Optimizes fuel maps, boost, timing, and throttle response. HOW: +10-40 hp for NA engines, +40-80+ hp for turbo cars depending on stage level.", whenToInstall: "Foundation for all other mods", pros: ["Best bang for buck", "Unlocks mod potential", "Improved drivability", "Removes timing retard"], cons: ["Voids warranty", "Must tune after each major mod", "Stage 3 requires supporting mods"], costRange: { min: 300, max: 1500 }, hpGain: { min: 10, max: 40, note: "NA: 10-40 hp, Turbo: 40-80 hp" } },
  { id: "intercooler-upgrade", name: "Intercooler Upgrades", category: "engine", difficulty: "Medium", description: "WHY: Keeps boosted engines cool for consistent power. WHAT: Cools compressed air from turbo/supercharger before entering engine. HOW: More consistent performance under load, prevents heat soak and power loss.", whenToInstall: "With turbo/supercharger upgrades", pros: ["Cooler boost temps", "More consistent power", "Better in heat"], cons: ["High cost", "Complex install", "Minimal gains without boost"], costRange: { min: 800, max: 2500 }, hpGain: { min: 5, max: 15 } },
  { id: "fuel-injectors-pump", name: "Fuel Injector / Pump Upgrades", category: "engine", difficulty: "Hard", description: "WHY: Needed for high-boost or E85 builds to prevent fuel system limiting. WHAT: Increases fuel delivery capacity with larger injectors and higher-flow pump. HOW: Supports larger turbo power safely and enables fuel-intensive builds (500+ hp).", whenToInstall: "When fuel delivery becomes limiting", pros: ["Supports 500+ HP builds", "Consistent fueling", "Cleaner combustion"], cons: ["Expensive", "Requires tuning", "May need return line"], costRange: { min: 600, max: 2000 }, hpGain: { min: 0, max: 5, note: "Support mod, minimal direct gain" } },

  // DRIVETRAIN MODS
  { id: "short-throw-shifter", name: "Short-Throw Shifter", category: "drivetrain", difficulty: "Easy", description: "WHY: Faster, sportier shifting feel. WHAT: Reduces shift distance between gears. HOW: Quicker gear changes and more driver engagement for a sportier driving experience.", whenToInstall: "Early mod, great for driver engagement", pros: ["Faster shifts", "Sportier feel", "Budget-friendly", "Easy DIY install"], cons: ["No performance gain", "May increase shift effort", "Can be notchy"], costRange: { min: 150, max: 350 } },
  { id: "upgraded-clutch", name: "Upgraded Clutch", category: "drivetrain", difficulty: "Hard", description: "WHY: Stock clutches slip with added horsepower. WHAT: Allows engine to transfer more torque to wheels with higher clamp load. HOW: Handles power reliably during hard acceleration without slipping.", whenToInstall: "When stock clutch slips above power threshold", pros: ["Hold more power", "Sportier engagement", "Less slippage"], cons: ["Higher effort", "Less durable daily use", "Expensive labor"], costRange: { min: 300, max: 1000 } },
  { id: "lightweight-flywheel", name: "Lightweight Flywheel", category: "drivetrain", difficulty: "Hard", description: "WHY: Faster engine response and acceleration. WHAT: Reduces rotational inertia of the flywheel. HOW: Quicker revs, faster acceleration, and more lively throttle feel.", whenToInstall: "With clutch upgrade", pros: ["Faster acceleration", "Quicker rev matching", "Better throttle response"], cons: ["Increased vibration", "Harder cold starts", "Engine damage risk if poor quality"], costRange: { min: 400, max: 1200 } },
  { id: "lsd", name: "Limited Slip Differential", category: "drivetrain", difficulty: "Hard", description: "WHY: Better traction in corners and launches. WHAT: Distributes power to both wheels instead of one. HOW: Improved grip and performance driving stability during acceleration and cornering.", whenToInstall: "When traction is limiting performance", pros: ["Better traction", "Improved acceleration", "Better handling on circuit"], cons: ["Complex install", "Requires tuning on road", "May wear diff faster"], costRange: { min: 1000, max: 3000 } },
  { id: "carbon-driveshaft", name: "Carbon Driveshaft", category: "drivetrain", difficulty: "Hard", description: "WHY: Reduce rotational mass and increase durability. WHAT: Replaces heavy steel shaft with carbon fiber. HOW: Faster acceleration and smoother drivetrain operation with reduced mass.", whenToInstall: "Performance/weight reduction build", pros: ["Reduced rotating mass", "Lighter weight", "Better resonance"], cons: ["Expensive", "Fragile", "Minimal real-world gain"], costRange: { min: 1500, max: 4000 } },

  // WHEELS & TIRES
  { id: "performance-tires", name: "Performance Tires", category: "wheels", difficulty: "Easy", description: "WHY: Best upgrade for grip and handling. WHAT: Uses softer rubber compound and advanced tread patterns. HOW: Faster cornering, shorter braking distance, and dramatically improved handling feel.", whenToInstall: "First upgrade if on all-season", pros: ["Massive grip improvement", "Better feedback", "Transform handling", "Improved braking"], cons: ["Faster wear", "Expensive", "Noise on highway"], costRange: { min: 600, max: 1200 }, hpGain: { min: 0, max: 0, note: "No HP but transforms handling" } },
  { id: "lightweight-wheels", name: "Forged Wheels", category: "wheels", difficulty: "Medium", description: "WHY: Stronger and lighter than stock wheels. WHAT: Reduces unsprung weight with forged alloy construction. HOW: Better ride quality, sharper handling, and improved acceleration response.", whenToInstall: "Weight reduction priority", pros: ["Reduced rotational mass", "Better acceleration", "Improved handling", "Better looks"], cons: ["Expensive", "May cost more than tires alone", "Specialty sizes hard to find"], costRange: { min: 1500, max: 4000 } },
  { id: "staggered-wheels", name: "Staggered Wheel Setup", category: "wheels", difficulty: "Easy", description: "WHY: Wider rear tires for better grip on RWD cars. WHAT: Increases rear wheel/tire size compared to front. HOW: Better performance on RWD cars with improved traction and reduced wheelspin.", whenToInstall: "With performance tires", pros: ["Better weight transfer", "Improved handling balance", "More aggressive stance"], cons: ["Limited tire selection", "Reduced comfort", "May affect speedometer"], costRange: { min: 800, max: 2500 } },
  { id: "wheel-spacers", name: "Wheel Spacers", category: "wheels", difficulty: "Easy", description: "WHY: Widens stance for appearance and performance. WHAT: Moves wheel outward from hub. HOW: Improved appearance and cornering stability with wider track width.", whenToInstall: "Budget stance mod", pros: ["Wider stance", "Reduced body roll", "Cheap", "Easy install"], cons: ["Reduced bearing life", "Bumpy ride", "May cause vibration if poor quality"], costRange: { min: 80, max: 200 } },

  // BRAKING MODS
  { id: "bbk", name: "Big Brake Kit", category: "brakes", difficulty: "Hard", description: "WHY: Stock brakes fade at high speeds. WHAT: Larger rotors and multi-piston calipers increase braking surface area. HOW: Shorter stopping distance and heat resistance with improved modulation.", whenToInstall: "Performance driving or high-speed driving", pros: ["Better stopping power", "Reduced fade", "Improved modulation", "Track-capable"], cons: ["Expensive", "Requires wheels that fit", "Heavier unsprung mass"], costRange: { min: 1200, max: 4500 } },
  { id: "performance-pads", name: "Performance Brake Pads", category: "brakes", difficulty: "Easy", description: "WHY: Better bite and durability than stock pads. WHAT: Uses high-friction material compounds. HOW: More stopping power and confidence with improved braking feel.", whenToInstall: "First braking upgrade", pros: ["Increased friction", "Better bite", "Improved modulation"], cons: ["Noise and dust", "Shorter lifespan", "Requires warm-up"], costRange: { min: 150, max: 400 } },
  { id: "drilled-slotted-rotors", name: "Drilled / Slotted Rotors", category: "brakes", difficulty: "Medium", description: "WHY: Prevent overheating and brake fade. WHAT: Improves cooling and gas venting through the rotor. HOW: More consistent braking under stress with better heat dissipation.", whenToInstall: "With brake pad upgrade", pros: ["Improved cooling", "Better performance", "More stopping power"], cons: ["May wear pads faster", "Mostly aesthetic upgrade"], costRange: { min: 200, max: 600 } },

  // SUSPENSION MODS
  { id: "lowering-springs", name: "Lowering Springs", category: "suspension", difficulty: "Medium", description: "WHY: Lower stance and better handling. WHAT: Reduces ride height with stiffer springs. HOW: Less body roll and sharper turns with improved suspension geometry.", whenToInstall: "Basic suspension tuning", pros: ["Improved looks", "Better handling", "Reduced body roll", "Budget-friendly"], cons: ["Harsher ride", "Potential scraping", "Uneven wear without alignment"], costRange: { min: 200, max: 500 } },
  { id: "coilovers", name: "Coilovers", category: "suspension", difficulty: "Hard", description: "WHY: Best balance of stance and performance. WHAT: Adjustable ride height and damping controls. HOW: Track-ready handling and tuning flexibility with full customization.", whenToInstall: "Serious handling enthusiasts", pros: ["Full adjustability", "Improved handling", "Ride height control", "Track-capable"], cons: ["Expensive", "Learning curve", "Requires tuning", "Can damage car if bad setup"], costRange: { min: 600, max: 3000 } },
  { id: "air-suspension", name: "Air Suspension", category: "suspension", difficulty: "Hard", description: "WHY: Show car stance with daily comfort. WHAT: Pneumatic bags replace traditional coils. HOW: Adjustable height on the fly with ride height control modes.", whenToInstall: "Premium build with budget", pros: ["Adjustable height", "Auto-leveling", "Track and comfort modes"], cons: ["Very expensive", "Complex install", "Reliability questions"], costRange: { min: 2000, max: 6000 } },
  { id: "sway-bars", name: "Sway Bars", category: "suspension", difficulty: "Medium", description: "WHY: Reduce body roll for better cornering. WHAT: Links left and right suspension sides together. HOW: Flat, stable cornering with reduced body lean.", whenToInstall: "Handling improvement priority", pros: ["Reduced body roll", "Better balance", "Improved feel"], cons: ["Harsher ride", "Increased understeer if unbalanced"], costRange: { min: 300, max: 800 } },
  { id: "camber-kits", name: "Camber Kits", category: "suspension", difficulty: "Hard", description: "WHY: Align wheels for stance or grip optimization. WHAT: Adjusts camber angle for track-specific tuning. HOW: Improved cornering or aggressive stance depending on application.", whenToInstall: "Advanced track setups", pros: ["Maximum grip potential", "Adjustable geometry", "Track optimization"], cons: ["Very expensive", "Requires expertise", "Voids warranty"], costRange: { min: 1000, max: 3500 } },

  // AERODYNAMICS
  { id: "front-splitter", name: "Front Splitter", category: "aero", difficulty: "Medium", description: "WHY: More front-end grip. WHAT: Increases downforce by reducing air pressure underneath. HOW: Stability at speed with improved aerodynamic balance.", whenToInstall: "With aero package", pros: ["Front downforce", "Improved grip", "Modern look"], cons: ["Risk of damage", "May require adjustment"], costRange: { min: 300, max: 1000 } },
  { id: "rear-diffuser", name: "Rear Diffuser", category: "aero", difficulty: "Hard", description: "WHY: Reduce drag and turbulence. WHAT: Manages airflow under car to expand at rear. HOW: High-speed stability and improved downforce distribution.", whenToInstall: "Aero package completion", pros: ["Rear downforce", "Improved high-speed grip", "Modern look"], cons: ["Expensive", "Complex install", "May increase drag"], costRange: { min: 500, max: 2000 } },
  { id: "side-skirts", name: "Side Skirts", category: "aero", difficulty: "Medium", description: "WHY: Improve aero efficiency. WHAT: Prevents air from going under the car. HOW: Better handling and reduced lift with smoother underflow.", whenToInstall: "Aero package", pros: ["Reduced drag", "Smoother underflow", "Aggressive look"], cons: ["Risk of damage", "Expensive", "May need replacement"], costRange: { min: 400, max: 1200 } },
  { id: "wing", name: "Ducktail / Lip Spoiler", category: "aero", difficulty: "Medium", description: "WHY: OEM+ stylish performance look. WHAT: Increases mild downforce on trunk lid. HOW: Subtle stability and appearance enhancement with modern styling.", whenToInstall: "Track or drag build", pros: ["Moderate downforce", "High-speed stability", "Modern look"], cons: ["Can affect aerodynamics if poorly designed", "May increase drag"], costRange: { min: 400, max: 2000 } },
  { id: "gt-wing", name: "GT Wing", category: "aero", difficulty: "Hard", description: "WHY: Maximum downforce for track use. WHAT: Creates pressure pushing rear wheels down. HOW: Track grip and improved cornering at high speeds.", whenToInstall: "Track-focused build", pros: ["Significant downforce", "Track capability", "Aggressive look"], cons: ["Increases drag", "Complex install", "May fail street emissions"], costRange: { min: 800, max: 3500 } },
  { id: "widebody", name: "Widebody Kit", category: "aero", difficulty: "Hard", description: "WHY: Accommodate wider wheels and aggressive stance. WHAT: Extended fenders and body panels. HOW: Allow wider tire setups and extreme stance modifications.", whenToInstall: "Ultimate stance build", pros: ["Aggressive look", "Accommodate wider setup", "Full custom feel"], cons: ["Expensive", "Complex paint/install", "Potential fitment issues"], costRange: { min: 2000, max: 8000 } },

  // INTERIOR & DIGITAL
  { id: "racing-seats", name: "Racing Seats", category: "interior", difficulty: "Medium", description: "WHY: Holds driver in place during aggressive driving. WHAT: Rigid bucket design with lateral support. HOW: Better control during aggressive driving and reduced fatigue.", whenToInstall: "Build priority mod", pros: ["Better support", "Lighter weight", "Aggressive look"], cons: ["Comfort compromise", "Expensive", "Discomfort on long drives"], costRange: { min: 1000, max: 3500 } },
  { id: "roll-cage", name: "Roll Cage", category: "interior", difficulty: "Hard", description: "WHY: Safety and rigidity for track driving. WHAT: Reinforces chassis with tubular frame. HOW: Track safety and better handling through increased body rigidity.", whenToInstall: "Track safety priority", pros: ["Safety enhancement", "Chassis stiffness", "Required for racing"], cons: ["Very expensive", "Requires welding", "Limits practicality"], costRange: { min: 2000, max: 6000 } },
  { id: "digital-gauges", name: "Digital Gauges", category: "interior", difficulty: "Medium", description: "WHY: Monitor boost, AFR, oil temp and other critical data. WHAT: Displays critical engine data on digital screen. HOW: Protects engine during performance driving with real-time monitoring.", whenToInstall: "Tech upgrade priority", pros: ["Modern look", "More information", "Customizable displays"], cons: ["Expensive", "Reliability questions", "May void warranty"], costRange: { min: 500, max: 2500 } },
  { id: "steering-wheel", name: "Steering Wheel Upgrade", category: "interior", difficulty: "Medium", description: "WHY: Better control and style. WHAT: Improves grip and reduces weight. HOW: Sportier driving feel with better feedback and control.", whenToInstall: "Performance driving upgrade", pros: ["Better grip", "Lighter weight", "Sporty look"], cons: ["Installation complexity", "Compatibility issues", "Expensive options"], costRange: { min: 300, max: 1500 } },

  // SPECIALTY MODS
  { id: "engine-swap", name: "Engine Swaps (LS, K-series, 2JZ)", category: "specialty", difficulty: "Hard", description: "WHY: Massive power potential. WHAT: Replaces entire engine with proven high-power unit. HOW: Extreme performance and reliability upgrades with virtually unlimited power potential.", whenToInstall: "Ultimate power goal", pros: ["Massive HP potential (200-500+)", "Proven platforms", "Infinite customization"], cons: ["Extremely expensive", "Complex install", "Emissions/legal issues", "Reliability questions"], costRange: { min: 5000, max: 20000 }, hpGain: { min: 200, max: 500 } },
  { id: "e85-conversion", name: "E85 Ethanol Conversion", category: "specialty", difficulty: "Medium", description: "WHY: More power with cooler combustion. WHAT: Runs engine on ethanol fuel (E85). HOW: 10-40 hp more with proper tune and cooler running temps.", whenToInstall: "With tune on turbo/supercharged car", pros: ["Increased power (10-40 hp)", "Cost-effective", "Cleaner combustion"], cons: ["Requires fuel system upgrade", "Lower fuel economy", "May not be available locally"], costRange: { min: 400, max: 1200 }, hpGain: { min: 10, max: 40 } },
  { id: "weight-reduction", name: "Weight Reduction Packages", category: "specialty", difficulty: "Medium", description: "WHY: Better acceleration and cornering. WHAT: Removes unnecessary mass throughout vehicle. HOW: Faster everything with improved power-to-weight ratio.", whenToInstall: "Performance optimization", pros: ["Better power-to-weight", "Improved handling", "Better acceleration"], cons: ["Reduced practicality", "May damage interior", "Warranty concerns"], costRange: { min: 300, max: 2000 } },
  { id: "built-internals", name: "Built Engine Internals (forged pistons, rods)", category: "specialty", difficulty: "Hard", description: "WHY: Handle huge boost without failure. WHAT: Stronger pistons, rods, crank for extreme stress. HOW: Supports 400-1000+ hp builds safely without internal failures.", whenToInstall: "1000+ HP builds", pros: ["Support extreme power", "Reliability at high boost", "Custom options"], cons: ["Extremely expensive", "Requires full rebuild", "Installation expertise needed"], costRange: { min: 3000, max: 10000 } },
  { id: "nitrous-oxide", name: "Nitrous Oxide (NOS)", category: "specialty", difficulty: "Hard", description: "WHY: Major temporary horsepower boost for acceleration or racing. WHAT: Injects nitrous oxide into the engine to increase oxygen for combustion. HOW: Provides sudden, dramatic power increase (50-200+ hp depending on setup) for short bursts. Used for drag racing and acceleration.", whenToInstall: "Racing or track-focused builds", pros: ["Massive temporary power", "Affordable compared to turbos", "Instant throttle response", "Customizable stages"], cons: ["Expensive installation", "Requires supporting modifications", "Fuel consumption spike", "Mechanical stress on engine"], costRange: { min: 1500, max: 4000 }, hpGain: { min: 50, max: 200, note: "Depends on setup and stage" } },
  { id: "methanol-injection", name: "Methanol Injection", category: "specialty", difficulty: "Hard", description: "WHY: Safely boost engine power by cooling intake air and preventing detonation. WHAT: Injects methanol into the intake to reduce temperatures and allow higher boost. HOW: Enables safer high-boost tuning with cooler combustion temperatures and prevention of knock/detonation. Typical gains of 15-40 hp with existing turbo.", whenToInstall: "Turbo/supercharger builds", pros: ["Cooler intake temps", "Allows higher boost safely", "Detonation prevention", "Moderate cost"], cons: ["Requires fuel system tuning", "Methanol availability", "Complex install", "Ongoing methanol cost"], costRange: { min: 800, max: 2500 }, hpGain: { min: 15, max: 40 } },
  
  // SHOW CAR & COSMETIC MODS
  { id: "vehicle-wrap", name: "Vehicle Wrap / Paint Wrap", category: "cosmetic", difficulty: "Medium", description: "WHY: Unique appearance and protection without permanent paint. WHAT: Vinyl covering applied over factory paint. HOW: Complete color/design change with protection and easy removal.", whenToInstall: "Show car builds", pros: ["Endless color options", "Reversible", "Protects factory paint", "Unique designs"], cons: ["Requires professional install", "Can fade over time", "Expensive"], costRange: { min: 1500, max: 5000 } },
  { id: "led-lighting", name: "LED Light Upgrades", category: "cosmetic", difficulty: "Medium", description: "WHY: Modern look and improved visibility. WHAT: Replaces stock lights with LED units. HOW: Cooler color temperature, better visibility, and modern appearance.", whenToInstall: "Show car or tech upgrade", pros: ["Modern appearance", "Better visibility", "Cooler color temps", "Customizable"], cons: ["Expensive", "May void warranty", "Complex install"], costRange: { min: 800, max: 3000 } },
  { id: "underglow", name: "Underglow / Neon Lighting", category: "cosmetic", difficulty: "Hard", description: "WHY: Maximum visual impact and aggressive look. WHAT: Neon or LED lights mounted under chassis. HOW: Creates dramatic glow effect for show cars and events.", whenToInstall: "Show builds only", pros: ["Dramatic appearance", "Highly customizable", "Night visibility"], cons: ["Illegal in many areas", "Expensive", "Battery drain"], costRange: { min: 500, max: 2000 } },
  { id: "wheel-color", name: "Wheel Painting / Powder Coat", category: "cosmetic", difficulty: "Easy", description: "WHY: Custom wheel appearance to match build theme. WHAT: Professional coating applied to wheels. HOW: Matte, gloss, or custom colors for unique look.", whenToInstall: "Show builds", pros: ["Custom appearance", "Durable finish", "Affordable relative to wheels"], cons: ["Requires wheel removal", "Paint can chip"], costRange: { min: 300, max: 1200 } },
  { id: "custom-audio", name: "Custom Audio Systems", category: "cosmetic", difficulty: "Hard", description: "WHY: Premium sound and visual interior upgrade. WHAT: High-end speakers, subwoofers, amplifiers. HOW: Professional sound quality with custom install and lighting.", whenToInstall: "Comfort build", pros: ["Premium sound quality", "Interior customization", "Resale appeal"], cons: ["Expensive", "Complex wiring", "Power draw"], costRange: { min: 1500, max: 6000 } },
  { id: "carbon-fiber", name: "Carbon Fiber Accents", category: "cosmetic", difficulty: "Medium", description: "WHY: Lightweight performance look. WHAT: Carbon fiber trim pieces and accents. HOW: Dashboard trim, door handles, and exterior trim for aggressive appearance.", whenToInstall: "Performance or show builds", pros: ["Lightweight", "Aggressive appearance", "Performance aesthetic"], cons: ["Expensive", "Fragile", "May not match all interiors"], costRange: { min: 800, max: 3500 } },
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
  { id: "cosmetic", name: "Show Car & Cosmetic Mods", icon: "Palette", description: "Appearance, wraps, lighting, and show car upgrades" },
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
