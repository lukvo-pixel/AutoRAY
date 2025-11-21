export interface PartInfo {
  name: string;
  category: string;
  function: string;
  location: string;
  howItWorks: string;
  symptomsOfFailure: string[];
  maintenanceInterval: string;
  averageCost: string;
  difficultyLevel: "Beginner" | "Intermediate" | "Advanced";
  relatedParts: string[];
  safetyWarnings?: string;
  vehicleType?: ("Gas" | "Hybrid" | "EV" | "Diesel" | "Performance")[];
  performanceImpact?: string;
  sportsCarVariations?: string;
}

export const partsDatabase: Record<string, PartInfo> = {
  // ========== ENGINE SYSTEM (10 parts) ==========
  "engine oil": {
    name: "Engine Oil",
    category: "Engine System",
    function: "Lubricates moving engine parts, reduces friction and wear, cools engine components, cleans by suspending contaminants, and helps seal piston rings.",
    location: "Stored in the oil pan at the bottom of the engine, circulated throughout engine via oil pump.",
    howItWorks: "The oil pump draws oil from the pan through a pickup tube, pushes it through an oil filter to remove debris, then distributes it under pressure through passages (galleries) to bearings, pistons, camshafts, and other moving parts. Gravity returns oil to the pan to repeat the cycle.",
    symptomsOfFailure: [
      "Engine knocking or ticking noises",
      "Oil pressure warning light",
      "Visible oil leaks under vehicle",
      "Blue smoke from exhaust (burning oil)",
      "Overheating engine",
      "Seized or damaged engine"
    ],
    maintenanceInterval: "Every 3,000-10,000 miles depending on oil type. Conventional: 3,000-5,000 miles. Synthetic blend: 5,000-7,500 miles. Full synthetic: 7,500-10,000 miles.",
    averageCost: "$35-$125 (Parts: $25-$75, Labor: $10-$50)",
    difficultyLevel: "Beginner",
    relatedParts: ["Oil Filter", "Oil Pan", "Oil Pump", "PCV Valve"],
    safetyWarnings: "Running engine with low or no oil causes immediate catastrophic damage. Never ignore oil pressure warning. Check oil level regularly.",
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"],
    performanceImpact: "High-quality synthetic oil reduces internal friction by up to 15%, directly improving horsepower delivery and fuel economy by 1-2%. Lower viscosity racing oils (0W-20, 0W-30) minimize pumping losses at high RPM, freeing up 5-10 horsepower in performance engines. Superior heat dissipation prevents oil breakdown under sustained high-load conditions, maintaining consistent oil pressure and preventing power loss from increased bearing clearances.",
    sportsCarVariations: "Racing applications use full synthetic oils like Mobil 1 Racing 0W-50 or Motul 300V with ester technology for extreme film strength. Track-focused oils maintain viscosity at 300°F+ temperatures. Dry-sump systems in Porsche GT3/GT4 models use specialized low-viscosity oils optimized for external oil tanks. High-performance diesel engines use 5W-40 synthetic with enhanced detergent packages. Some exotic engines (Ferrari, Lamborghini) require manufacturer-specific synthetic blends with unique additive packages."
  },
  
  "oil filter": {
    name: "Oil Filter",
    category: "Engine System",
    function: "Removes contaminants, dirt, and metal particles from engine oil to prevent engine wear and maintain oil cleanliness.",
    location: "Screwed onto engine block, typically on the side or bottom-front of the engine.",
    howItWorks: "Oil flows from the oil pump through the filter's inlet, passes through pleated filter media that traps particles as small as 25-30 microns, then exits through the center tube back into the engine. A bypass valve allows oil flow if filter becomes clogged.",
    symptomsOfFailure: [
      "Low oil pressure warning",
      "Metallic engine noise",
      "Dirty or black oil",
      "Engine performance decline",
      "Oil leaking from filter"
    ],
    maintenanceInterval: "Change with every oil change (3,000-10,000 miles). Never reuse an oil filter.",
    averageCost: "$10-$30 (Usually included in oil change service)",
    difficultyLevel: "Beginner",
    relatedParts: ["Engine Oil", "Oil Pan", "Oil Pump"],
    safetyWarnings: "A clogged oil filter restricts oil flow, starving engine components of lubrication.",
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"],
    performanceImpact: "A high-efficiency filter maintains consistent oil pressure across all RPM ranges, preventing pressure drops that can cost 2-5 horsepower. Clean oil flowing through bearings reduces parasitic friction losses, improving throttle response and allowing engine to rev more freely. Premium filters with better filtration (down to 10-15 microns) extend bearing life and maintain tighter tolerances, preserving peak performance over the engine's lifespan.",
    sportsCarVariations: "Performance filters like K&N HP-Series use synthetic media with 99% efficiency at 20 microns while flowing 30% more oil than standard filters. Racing applications use high-flow filters with reinforced canisters rated to 500+ PSI for extreme oil pressure. Some track cars use remote-mount filters with larger surface area (3-4x stock) for better cooling and debris capacity. Dry-sump systems often use inline cartridge filters with reusable stainless steel mesh. Magnetic drain plugs complement filtration by capturing metal particles."
  },
  
  "timing belt": {
    name: "Timing Belt / Timing Chain",
    category: "Engine System",
    function: "Synchronizes rotation of crankshaft and camshaft(s) to ensure valves open and close at precise times during engine operation.",
    location: "Front of engine behind timing cover, connecting crankshaft pulley to camshaft sprocket(s).",
    howItWorks: "Rubber belt with teeth (timing belt) or metal chain (timing chain) rotates camshaft at exactly half crankshaft speed. This precise timing ensures intake valves open for fuel/air mixture, exhaust valves open to release gases, all synchronized with piston movement.",
    symptomsOfFailure: [
      "Engine won't start or runs roughly",
      "Ticking noise from front of engine",
      "Engine misfires",
      "Visible cracks or wear on belt",
      "Oil leaks near timing cover",
      "Check engine light with timing codes"
    ],
    maintenanceInterval: "Belt: 60,000-100,000 miles (replace preventatively). Chain: 150,000-200,000 miles or lifetime (depends on maintenance).",
    averageCost: "Belt: $500-$1,200 (Parts: $150-$400, Labor: $350-$800). Chain: $800-$2,000 if replacement needed.",
    difficultyLevel: "Advanced",
    relatedParts: ["Water Pump", "Tensioner", "Idler Pulleys", "Camshaft", "Crankshaft"],
    safetyWarnings: "CRITICAL: Broken timing belt in interference engine causes catastrophic valve/piston collision damage ($3,000-$8,000 repair). Replace on schedule!",
    vehicleType: ["Gas", "Hybrid", "Diesel"],
    performanceImpact: "Precise valve timing directly affects engine breathing, volumetric efficiency, and power output across the RPM range. Worn or stretched timing components can retard cam timing by 2-5 degrees, reducing peak horsepower by 5-10% and hurting throttle response. Fresh timing belt/chain with proper tension ensures optimal valve overlap for maximum cylinder filling, improving low-end torque and high-RPM power delivery.",
    sportsCarVariations: "Performance engines use double-row timing chains for enhanced strength and minimal stretch at high RPM (BMW S engines, Nissan VR38DETT). Racing timing belts from Gates Racing or Dayco use aramid fiber (Kevlar) construction with reinforced teeth for 15,000+ RPM capability. Adjustable cam gears allow tuners to advance/retard timing by ±10 degrees for custom power curves. Dry-sump race engines use gear-driven camshafts (no belt/chain) for zero timing slop and reliability at 9,000+ RPM."
  },
  
  "pistons": {
    name: "Pistons & Piston Rings",
    category: "Engine System",
    function: "Convert pressure from combustion into mechanical force, moving up and down in cylinders to turn the crankshaft.",
    location: "Inside engine cylinders, connected to crankshaft via connecting rods.",
    howItWorks: "During intake stroke, piston moves down creating vacuum to draw fuel/air. Compression stroke moves up, compressing mixture. Spark ignites mixture, explosion forces piston down (power stroke), turning crankshaft. Exhaust stroke pushes burned gases out. Rings seal combustion chamber and control oil.",
    symptomsOfFailure: [
      "Loss of compression and power",
      "Excessive oil consumption",
      "Blue smoke from exhaust",
      "Loud knocking or slapping noise",
      "Failed compression test",
      "Blow-by from crankcase"
    ],
    maintenanceInterval: "Should last engine lifetime (200,000+ miles) with proper maintenance. Piston rings may wear sooner in high-mileage engines.",
    averageCost: "$2,500-$6,000+ (Major engine rebuild or replacement)",
    difficultyLevel: "Advanced",
    relatedParts: ["Cylinder Head", "Connecting Rods", "Crankshaft", "Engine Oil", "Cylinder Walls"],
    safetyWarnings: "Piston failure can destroy engine. Regular oil changes critical to piston longevity. Detonation (pre-ignition) can shatter pistons.",
    vehicleType: ["Gas", "Diesel", "Performance"],
    performanceImpact: "Piston weight directly affects engine acceleration response and maximum RPM capability. Heavy pistons increase reciprocating mass, limiting rev potential and throttle response. Compression ratio (determined by piston crown design) fundamentally controls power output - raising compression from 10:1 to 12:1 can add 10-15% more power. Ring tension affects friction losses, with low-tension rings freeing up 3-8 horsepower while sacrificing some oil control.",
    sportsCarVariations: "Forged aluminum pistons (JE, Wiseco, CP Carrillo) are 20-30% lighter than cast pistons, withstanding 1,000+ horsepower and 8,500+ RPM operation. Forged pistons use slipper skirt designs to minimize weight and friction. High-compression pistons (11:1 to 14:1) maximize naturally aspirated power. Turbocharged applications use low-compression forged pistons (8.5:1 to 9.5:1) with dished crowns to handle boost pressure. Coated pistons feature ceramic thermal barrier coatings that reflect combustion heat, keeping more energy in the expanding gases for power. Some race engines use titanium wrist pins to further reduce reciprocating weight."
  },
  
  "cylinder head": {
    name: "Cylinder Head",
    category: "Engine System",
    function: "Houses intake/exhaust valves, valve springs, camshaft(s), and forms combustion chamber. Allows fuel/air in and exhaust gases out.",
    location: "Bolted to top of engine block, sealed with head gasket.",
    howItWorks: "Contains precisely machined passages for coolant and oil. Camshaft operates valves at precise times. Combustion occurs in chamber formed between head, cylinder walls, and piston top. Spark plug or diesel injector threads into head.",
    symptomsOfFailure: [
      "Overheating engine",
      "White smoke from exhaust (coolant burning)",
      "Milky oil (coolant contamination)",
      "Loss of compression",
      "Rough idle or misfires",
      "Coolant loss with no visible leak"
    ],
    maintenanceInterval: "Should last engine lifetime. Head gasket may need replacement at 100,000-200,000 miles if overheating occurs.",
    averageCost: "$1,500-$3,500 (Head gasket replacement). $2,000-$5,000+ (head rebuild/replacement)",
    difficultyLevel: "Advanced",
    relatedParts: ["Head Gasket", "Valves", "Camshaft", "Timing Belt/Chain", "Coolant"],
    safetyWarnings: "Warped head from overheating requires machining or replacement. Never ignore overheating - causes permanent head damage.",
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"],
    performanceImpact: "Port design and valve size dictate maximum airflow, directly limiting horsepower potential. Larger intake/exhaust ports increase breathing capacity, adding 10-30% more power at high RPM. Combustion chamber shape affects flame propagation speed, compression efficiency, and detonation resistance. CNC-ported heads with polished runners reduce flow restriction, improving volumetric efficiency by 15-25% and boosting both torque and horsepower across the entire RPM range.",
    sportsCarVariations: "Performance cylinder heads feature CNC-ported runners optimized for maximum flow (250+ CFM intake flow vs. 180 CFM stock). Aftermarket heads from Edelbrock, AFR, or Trick Flow use larger valves (2.08\" intake vs. 1.94\" stock on LS engines). Multi-valve designs (DOHC 4-valve-per-cylinder) flow significantly more air than 2-valve OHV heads. Racing heads use titanium valves, beehive springs for high-RPM reliability, and bronze valve guides. Some exotic engines feature individual throttle bodies per cylinder. Dry-sump heads incorporate integrated oil scavenging passages."
  },
  
  "crankshaft": {
    name: "Crankshaft",
    category: "Engine System",
    function: "Converts reciprocating (up-down) piston motion into rotational motion to drive transmission and wheels.",
    location: "Bottom of engine block, supported by main bearings.",
    howItWorks: "Forged steel shaft with offset throws (crank pins) where connecting rods attach. As pistons push down during power stroke, connecting rods push on offset throws, creating rotating force. Counterweights balance forces. Front drives accessories via belt, rear connects to flywheel/transmission.",
    symptomsOfFailure: [
      "Severe knocking noise from engine bottom",
      "Low oil pressure",
      "Metal shavings in oil",
      "Engine vibration",
      "Engine won't turn over",
      "Check engine light with crank sensor codes"
    ],
    maintenanceInterval: "Should last 200,000+ miles with proper oil maintenance. Bearings may need replacement at high mileage.",
    averageCost: "$2,000-$5,000+ (Requires full engine disassembly or replacement)",
    difficultyLevel: "Advanced",
    relatedParts: ["Connecting Rods", "Main Bearings", "Flywheel", "Harmonic Balancer", "Engine Oil"],
    safetyWarnings: "Crankshaft failure destroys engine. Regular oil changes prevent bearing wear. Low oil pressure can spin bearings.",
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"],
    performanceImpact: "Crankshaft design affects engine balance, vibration levels, and rev capability. Counterweight configuration determines smoothness - inline-6 and flat-6 engines achieve perfect primary and secondary balance. Heavier cranks store more rotational inertia, improving low-RPM torque but slowing acceleration. Lighter cranks allow faster engine response and higher RPM operation. Stroke length (crank throw) determines engine displacement and torque characteristics - longer strokes create more leverage for low-end torque, while shorter strokes permit higher RPM operation.",
    sportsCarVariations: "Forged steel crankshafts (4340 chromoly) handle 1,500+ horsepower with enhanced fatigue resistance compared to cast iron cranks. Stroker cranks increase displacement by adding stroke (e.g., LS 4.8L to 5.3L), boosting torque 10-15%. Lightweight billet cranks reduce rotating mass by 15-20%, improving throttle response and allowing 9,000+ RPM operation. Knife-edged and polished counterweights reduce windage losses in the crankcase, freeing 5-10 horsepower. Cross-drilled journals improve oil flow to bearings under extreme loads. Some race cranks use nitrided journals for extreme surface hardness."
  },
  
  "camshaft": {
    name: "Camshaft",
    category: "Engine System",
    function: "Opens and closes intake and exhaust valves at precise times using rotating lobes, controlling engine breathing.",
    location: "In cylinder head (DOHC/SOHC) or engine block (pushrod engines).",
    howItWorks: "Driven by timing belt/chain at half crankshaft speed. Egg-shaped lobes press on followers/rockers, pushing valves open against spring pressure. As lobe rotates away, spring closes valve. Lobe profile determines valve timing, lift, and duration.",
    symptomsOfFailure: [
      "Ticking or tapping noise from engine",
      "Loss of power and performance",
      "Rough idle",
      "Check engine light with cam codes",
      "Failed emissions test",
      "Misfires at certain RPMs"
    ],
    maintenanceInterval: "Should last 150,000-250,000 miles. Regular oil changes critical. Variable valve timing (VVT) systems need clean oil.",
    averageCost: "$1,500-$3,000+ (Parts: $400-$1,200, Labor: $1,000-$2,000)",
    difficultyLevel: "Advanced",
    relatedParts: ["Timing Belt/Chain", "Valves", "Lifters", "VVT Solenoid", "Engine Oil"],
    safetyWarnings: "Worn camshaft lobes reduce valve lift, hurting performance and fuel economy. Variable valve timing failure can cause drivability issues.",
    vehicleType: ["Gas", "Hybrid", "Performance"],
    performanceImpact: "Camshaft profile is the single most influential tuning component for engine character and power delivery. Lobe lift determines how far valves open (higher lift = more airflow = more power). Duration controls how long valves stay open (longer duration = more top-end power, rougher idle). Valve overlap (intake/exhaust both open) affects idle quality, emissions, and power band. Aggressive cams can add 30-80+ horsepower but sacrifice low-RPM drivability. Variable valve timing (VVT) allows multiple cam profiles for broad powerband.",
    sportsCarVariations: "Performance camshafts from COMP Cams, Crower, or Skunk2 feature aggressive profiles with 0.500\"-0.650\" lift (vs. 0.400\" stock) and 250-290° duration for 15-40% more peak power. Stage 1 cams maintain reasonable idle, Stage 2-3 require upgraded valve springs and create lumpy idle. Roller cams use roller lifters to reduce friction, gaining 10-15 HP. Variable valve timing systems like VTEC (Honda), VANOS (BMW), and VVL (Nissan) switch between economy and performance profiles. Racing solid-lifter cams require valve lash adjustment but tolerate 8,500+ RPM. Billet cores offer superior strength for extreme valve spring pressures."
  },
  
  "head gasket": {
    name: "Head Gasket",
    category: "Engine System",
    function: "Seals junction between cylinder head and engine block, preventing leakage of combustion gases, coolant, and oil.",
    location: "Sandwiched between cylinder head and engine block.",
    howItWorks: "Multi-layer steel or composite gasket with engineered holes and sealing rings. Compressed by head bolts to specific torque, creating seal under extreme pressure and temperature. Seals combustion chambers, oil passages, and coolant passages independently.",
    symptomsOfFailure: [
      "Engine overheating",
      "White exhaust smoke (coolant burning)",
      "Bubbles in coolant reservoir",
      "Milky oil (coolant in oil)",
      "Loss of power",
      "Rough idle or misfires",
      "External coolant or oil leak between head and block"
    ],
    maintenanceInterval: "Should last 100,000-200,000+ miles. Failure typically from overheating events.",
    averageCost: "$1,200-$2,500 (Parts: $100-$300, Labor: $1,000-$2,200). Can be higher for V6/V8.",
    difficultyLevel: "Advanced",
    relatedParts: ["Cylinder Head", "Engine Block", "Coolant", "Head Bolts", "Timing Components"],
    safetyWarnings: "Blown head gasket can cause catastrophic engine damage if driven. Stop immediately if white smoke appears. Overheating is main cause of gasket failure.",
    vehicleType: ["Gas", "Hybrid", "Diesel"],
    performanceImpact: "Head gasket integrity is critical for maintaining compression, which directly determines power output. Even minor leaks reduce cylinder pressure, causing 10-20% power loss, rough running, and poor fuel economy. Proper sealing ensures maximum energy from combustion transfers to the pistons rather than escaping. Upgraded gaskets maintain seal under high boost pressure (turbo/supercharged engines) and extreme cylinder pressures from performance modifications.",
    sportsCarVariations: "Multi-layer steel (MLS) gaskets from Cometic or Fel-Pro offer superior sealing for boosted applications up to 30+ PSI and 1,000+ horsepower. Copper head gaskets provide excellent thermal conductivity and conformability for race engines with o-ringed blocks. Some use 0.040\"-0.060\" thicker gaskets to lower compression ratio for turbo applications. Performance head studs (ARP L19 or 2000-series) replace bolts, providing 2-3x clamping force to prevent gasket movement under extreme cylinder pressures. O-ringing the block or head creates additional fire ring seal for 2,000+ HP drag racing applications."
  },
  
  "oil pump": {
    name: "Oil Pump",
    category: "Engine System",
    function: "Circulates engine oil under pressure throughout the engine to lubricate moving parts.",
    location: "Inside engine, typically in oil pan or front of engine, driven by crankshaft or camshaft.",
    howItWorks: "Gear-type or rotor-type pump creates suction to draw oil from pan through pickup screen. Gears or rotors pressurize oil, pushing it through oil filter and into engine galleries. Pressure relief valve prevents excessive pressure. Flow increases with engine RPM.",
    symptomsOfFailure: [
      "Low oil pressure warning light",
      "Engine knocking or ticking",
      "Oil pressure gauge reading low",
      "Engine overheating",
      "Whining noise from oil pan area",
      "Complete engine failure"
    ],
    maintenanceInterval: "Should last 150,000+ miles. Regular oil changes prevent wear. Use correct oil viscosity.",
    averageCost: "$300-$1,000 (Parts: $100-$400, Labor: $200-$600). Varies by engine type and accessibility.",
    difficultyLevel: "Advanced",
    relatedParts: ["Engine Oil", "Oil Filter", "Oil Pan", "Pickup Tube", "Pressure Relief Valve"],
    safetyWarnings: "CRITICAL: Oil pump failure causes immediate engine damage. Never drive with low oil pressure warning. Engine can seize within minutes.",
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"],
    performanceImpact: "Adequate oil pressure at all RPM ranges is essential for bearing protection and maximum power. Insufficient pressure causes bearing wear and power-robbing friction, while excessive pressure wastes energy driving the pump. Stock pumps often can't maintain pressure above 6,000-7,000 RPM or with low-viscosity racing oils. High-volume pumps provide 20-30% more flow, ensuring proper lubrication at high RPM and reducing parasitic power losses from cavitation.",
    sportsCarVariations: "High-volume oil pumps from Melling or Moroso flow 30-50% more oil than stock, maintaining 60-80 PSI at high RPM in performance engines. Dry-sump systems use external multi-stage pumps with separate scavenge and pressure sections, eliminating oil starvation during high-G cornering and allowing lower engine placement. Dry-sump systems can generate 100+ PSI for extreme bearing loads. Billet aluminum pump housings prevent flex at high pressure. Adjustable pressure relief valves allow tuning optimal pressure (typically 60-70 PSI hot idle, 80-90 PSI at RPM)."
  },
  
  "valve cover gasket": {
    name: "Valve Cover Gasket",
    category: "Engine System",
    function: "Seals valve cover to cylinder head, containing oil in valve train area.",
    location: "Between valve cover and cylinder head.",
    howItWorks: "Rubber, cork, or silicone gasket compressed by valve cover bolts creates oil-tight seal. Withstands high temperatures and oil contact.",
    symptomsOfFailure: [
      "Oil leak from top of engine",
      "Burning oil smell",
      "Low oil level",
      "Oil on spark plugs or ignition coils",
      "Smoke from engine bay"
    ],
    maintenanceInterval: "Replace every 60,000-100,000 miles or when leaking. Rubber gaskets harden over time.",
    averageCost: "$150-$450 (Parts: $30-$100, Labor: $100-$350)",
    difficultyLevel: "Beginner",
    relatedParts: ["Valve Cover", "PCV Valve", "Breather Hose", "Engine Oil"],
    safetyWarnings: "Oil leaking onto hot exhaust manifold can cause fire risk. Fix leaks promptly.",
    vehicleType: ["Gas", "Hybrid", "Diesel"],
    performanceImpact: "While primarily a sealing component, valve cover gasket health indirectly affects performance by maintaining proper crankcase vacuum through PCV system. Leaks can cause vacuum leaks affecting idle quality and air/fuel mixture. Oil leaking onto hot components creates smoke and fire hazard during performance driving. Proper seal ensures correct blow-by ventilation, which is critical for emissions and engine longevity in turbocharged applications with higher crankcase pressures.",
    sportsCarVariations: "Performance valve cover gaskets use high-temp silicone rubber rated to 400°F+ (vs. 250°F standard) for track use and turbo applications. Some use molded rubber with steel core for enhanced durability and reusability. Racing valve covers often use o-ring style seals in machined grooves for superior sealing under valve train vibration. Breather systems on performance engines use larger PCV valves or catch cans to handle increased blow-by from high boost pressure. Baffled valve covers prevent oil from escaping breathers during high-G cornering."
  },

  // ========== COOLING SYSTEM (8 parts) ==========
  "radiator": {
    name: "Radiator",
    category: "Cooling System",
    function: "Cools hot engine coolant by transferring heat to outside air before returning coolant to engine.",
    location: "Front of vehicle behind grille, ahead of engine.",
    howItWorks: "Hot coolant from engine enters top of radiator, flows down through thin aluminum tubes surrounded by cooling fins. Air flowing through radiator (from vehicle motion or cooling fan) absorbs heat from fins. Cooled coolant exits bottom, returns to engine.",
    symptomsOfFailure: [
      "Engine overheating",
      "Coolant leaks under vehicle",
      "Low coolant level",
      "Rust or discoloration in coolant",
      "Steam from engine bay",
      "Damaged or bent cooling fins"
    ],
    maintenanceInterval: "Should last 100,000-150,000 miles. Flush coolant every 30,000-50,000 miles.",
    averageCost: "$300-$900 (Parts: $150-$500, Labor: $150-$400)",
    difficultyLevel: "Intermediate",
    relatedParts: ["Radiator Cap", "Coolant", "Thermostat", "Water Pump", "Cooling Fan"],
    safetyWarnings: "Never open radiator cap when hot - can cause severe burns from pressurized steam. Engine overheating can warp cylinder head.",
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"],
    performanceImpact: "Effective cooling prevents power loss from heat soak and detonation. Engines lose 3-5% horsepower for every 10°F above optimal operating temperature due to reduced air density and timing retardation. Insufficient cooling causes ECU to pull ignition timing (up to 8-10 degrees), reducing power by 15-25%. Track driving or towing creates extreme heat loads - adequate cooling maintains consistent power output and prevents catastrophic overheating damage.",
    sportsCarVariations: "Performance radiators feature 2-3 row all-aluminum construction (vs. 1-row plastic/aluminum stock) with 40-60% more cooling capacity. Brands like Mishimoto, CSF, and Koyo use TIG-welded end tanks and brazed cores for durability under 25+ PSI boost pressure. Thicker cores (2.5\"-3\" vs. 1.5\" stock) and larger tube diameters maximize heat dissipation. Track-spec radiators add oil cooler bungs and transmission cooler integration. Some use cross-flow design for lower coolant temperature and reduced pressure drop. Racing radiators may be mounted horizontally or use electric fans for optimal airflow."
  },
  
  "water pump": {
    name: "Water Pump",
    category: "Cooling System",
    function: "Circulates coolant through engine block, cylinder head, radiator, and heater core to maintain optimal engine temperature.",
    location: "Front of engine, driven by serpentine belt or timing belt. Some vehicles have electric water pumps.",
    howItWorks: "Pump's impeller (fan-like blades) spins, creating pressure that pushes coolant through the cooling system. Hot coolant from engine flows to radiator where it's cooled, then cycles back through engine.",
    symptomsOfFailure: [
      "Coolant leak near front of engine",
      "Engine overheating",
      "Steam from under hood",
      "Grinding or whining noise from front of engine",
      "Coolant level dropping",
      "Heater not working properly"
    ],
    maintenanceInterval: "60,000-100,000 miles. Often replaced with timing belt service if belt-driven.",
    averageCost: "$300-$750 (Parts: $100-$350, Labor: $200-$450). More if timing belt must be removed.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Thermostat", "Radiator", "Coolant Hoses", "Timing Belt", "Radiator Cap"],
    safetyWarnings: "A failed water pump can cause catastrophic engine damage from overheating. Never continue driving if temperature gauge shows hot.",
    vehicleType: ["Gas", "Hybrid", "Diesel"],
    performanceImpact: "Proper coolant flow is critical for consistent power output and preventing heat-related timing retard. Cavitation in worn pumps reduces flow by 30-40%, causing hot spots that trigger knock sensors and pull timing. High-volume pumps improve flow by 20-30%, reducing coolant temperature by 10-15°F and maintaining optimal combustion chamber temperatures for maximum power. Electric pumps allow variable speed control, providing extra flow during track use while reducing parasitic drag at cruise.",
    sportsCarVariations: "High-flow water pumps from Stewart Components or Meziere use larger impellers and improved vane design for 25-35% more flow than stock. Electric water pumps eliminate belt-driven parasitic losses (recovering 5-8 HP) and allow coolant circulation when engine is off for heat soak prevention. Racing pumps use billet aluminum housings and bronze bushings for durability at 8,000+ RPM. Some feature adjustable flow rates via PWM controllers. BMW and Corvette use variable-speed electric pumps that optimize flow based on engine load and temperature."
  },
  
  "thermostat": {
    name: "Thermostat",
    category: "Cooling System",
    function: "Regulates engine coolant temperature by controlling coolant flow to radiator, helping engine reach and maintain optimal operating temperature.",
    location: "In housing where upper radiator hose connects to engine.",
    howItWorks: "Wax-filled valve that expands when heated. When engine is cold, thermostat closes, blocking coolant flow to radiator so engine warms quickly. At preset temperature (usually 180-195°F), wax expands, opening valve to allow coolant circulation through radiator.",
    symptomsOfFailure: [
      "Engine overheating",
      "Engine takes too long to warm up",
      "Temperature gauge fluctuating",
      "Heater blowing cold air",
      "Check engine light (temperature codes)",
      "Poor fuel economy"
    ],
    maintenanceInterval: "Replace every 100,000 miles or when coolant is flushed. Inexpensive insurance against overheating.",
    averageCost: "$150-$350 (Parts: $20-$80, Labor: $100-$250)",
    difficultyLevel: "Beginner",
    relatedParts: ["Coolant", "Radiator", "Water Pump", "Temperature Sensor"],
    safetyWarnings: "Stuck-closed thermostat causes rapid overheating and potential head gasket failure. Stuck-open increases emissions and fuel consumption.",
    vehicleType: ["Gas", "Hybrid", "Diesel"],
    performanceImpact: "Maintaining optimal operating temperature (190-210°F) is crucial for maximum power and efficiency. Engines running too cold lose 5-10% power from poor fuel atomization and rich mixture. Running too hot causes timing retard and reduced air density. Proper temperature management ensures closed-loop fuel control, optimal combustion efficiency, and consistent power delivery. Lower thermostats can help prevent heat soak on track but sacrifice cold-start efficiency.",
    sportsCarVariations: "Performance thermostats use lower opening temperatures (160-180°F vs. 195°F stock) to reduce intake charge temperatures and prevent heat soak during track use. Brands like Mishimoto or StantSuper offer high-flow designs with larger bypass ports. Some racing applications remove thermostats entirely or use adjustable thermostats with remote temperature sensors. Turbocharged engines may use dual thermostats for separate engine and turbo cooling circuits. Electronic thermostats in modern performance cars (BMW, Mercedes AMG) actively modulate coolant flow based on driving conditions."
  },
  
  "radiator cap": {
    name: "Radiator Cap / Coolant Reservoir Cap",
    category: "Cooling System",
    function: "Maintains cooling system pressure (13-16 psi), raises coolant boiling point, and allows coolant expansion/contraction.",
    location: "On top of radiator or coolant reservoir tank.",
    howItWorks: "Contains pressure valve and vacuum valve. As coolant heats and expands, pressure builds. Cap releases excess pressure to overflow tank at preset PSI (usually 13-16). When engine cools, vacuum draws coolant back from reservoir. Higher pressure raises boiling point to ~260°F instead of 212°F.",
    symptomsOfFailure: [
      "Engine overheating",
      "Coolant leaking from overflow",
      "Hissing or steam from cap",
      "Collapsed radiator hoses",
      "Coolant boiling in reservoir",
      "Low coolant level"
    ],
    maintenanceInterval: "Replace every 50,000-100,000 miles or if pressure-testing reveals failure.",
    averageCost: "$15-$40 (Parts only, simple DIY replacement)",
    difficultyLevel: "Beginner",
    relatedParts: ["Radiator", "Coolant", "Overflow Reservoir", "Radiator Hoses"],
    safetyWarnings: "NEVER open cap when engine is hot - can spray boiling coolant causing severe burns. Wait until engine completely cools.",
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"],
    performanceImpact: "System pressure directly determines coolant boiling point, which affects cooling efficiency and power output. Each PSI adds approximately 3°F to boiling point - 16 PSI cap raises boiling point from 212°F to ~260°F. Higher pressure prevents coolant boiling during sustained high-load operation, maintaining consistent cooling and preventing steam pockets that cause hot spots and knock. Inadequate pressure allows localized boiling, triggering knock sensors and timing retard that costs 10-20 HP.",
    sportsCarVariations: "High-pressure radiator caps rated at 1.8 bar (26 PSI) or 2.0 bar (29 PSI) raise boiling point to 275-285°F for track use and forced induction applications. Performance caps from Stant, Gates, or OEM+ feature stronger springs and improved sealing for sustained high-temperature operation. Some racing applications use 30+ PSI caps with upgraded radiator construction. Coolant expansion tanks may be enlarged for track use. Safety release caps vent pressure in controlled manner to prevent violent eruptions. Billet aluminum caps provide bling factor and improved heat dissipation."
  },
  
  "coolant hoses": {
    name: "Radiator Hoses & Coolant Hoses",
    category: "Cooling System",
    function: "Transfer coolant between engine, radiator, heater core, and other cooling system components.",
    location: "Throughout engine bay, connecting cooling system components.",
    howItWorks: "Reinforced rubber hoses withstand high temperatures and pressure. Upper hose carries hot coolant from engine to radiator. Lower hose returns cooled coolant to engine. Heater hoses supply hot coolant to cabin heater.",
    symptomsOfFailure: [
      "Coolant leaks",
      "Visible cracks, bulges, or soft spots in hoses",
      "Engine overheating",
      "Sweet smell of coolant",
      "Hose collapse (vacuum leak)",
      "Low coolant level"
    ],
    maintenanceInterval: "Inspect during oil changes. Replace every 50,000-100,000 miles or when showing wear. Replace all hoses if one fails.",
    averageCost: "$150-$400 for major hoses (Parts: $50-$150, Labor: $100-$250)",
    difficultyLevel: "Beginner",
    relatedParts: ["Radiator", "Water Pump", "Thermostat", "Heater Core", "Hose Clamps"],
    safetyWarnings: "Burst hose causes immediate coolant loss and overheating. Check hoses for bulges or cracks - these indicate imminent failure.",
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"],
    performanceImpact: "Hose restrictions and collapses reduce coolant flow, causing localized hot spots that trigger knock sensors and timing retard. Collapsed lower radiator hose from vacuum can reduce flow by 50%, overheating engine and losing 15-25% power. Quality hoses maintain full bore diameter under all conditions, ensuring maximum coolant flow for consistent cooling performance. Silicone hoses resist heat cycling better than rubber, maintaining performance longer in high-heat applications.",
    sportsCarVariations: "Performance silicone coolant hoses from Mishimoto, Samco Sport, or HPS resist temperatures to 350-400°F (vs. 250°F rubber) and last 2-3x longer. Silicone hoses won't collapse under vacuum, maintaining consistent flow. Reinforced with 3-5 ply aramid fiber for strength at 40+ PSI boost pressure. Color options (blue, red, black) match engine bay aesthetics. Stainless steel wire-reinforced hoses prevent collapse and kinking. Some race cars use hard aluminum piping with silicone couplers for maximum flow and heat dissipation. T-bolt clamps replace spring clamps for secure sealing."
  },
  
  "cooling fan": {
    name: "Engine Cooling Fan",
    category: "Cooling System",
    function: "Pulls air through radiator when vehicle is stopped or moving slowly to maintain cooling efficiency.",
    location: "Mounted behind radiator, either mechanical (belt-driven) or electric (thermostat controlled).",
    howItWorks: "Electric fans activate when coolant reaches certain temperature or when A/C is on. PCM monitors coolant temp sensor and triggers fan relay. Fan pulls ambient air through radiator fins, cooling the coolant. Mechanical fans are belt-driven with viscous clutch that engages when hot.",
    symptomsOfFailure: [
      "Engine overheating at idle or in traffic",
      "Fan not spinning when engine hot",
      "Loud roaring noise (mechanical fan)",
      "A/C not cooling properly",
      "Check engine light (fan circuit codes)",
      "Blown fan fuse"
    ],
    maintenanceInterval: "Should last 100,000+ miles. Electric fan motors can fail sooner. Inspect fan clutch on mechanical fans.",
    averageCost: "$200-$600 (Parts: $100-$350, Labor: $100-$250)",
    difficultyLevel: "Intermediate",
    relatedParts: ["Radiator", "Coolant Temperature Sensor", "Fan Relay", "Thermostat"],
    safetyWarnings: "Electric fans can turn on unexpectedly even with engine off - keep hands away. Broken fan blades can damage radiator.",
    vehicleType: ["Gas", "Hybrid", "Diesel"],
    performanceImpact: "Adequate airflow at low speeds prevents heat soak that causes power loss. Insufficient cooling from failed fan allows temperatures to spike 30-50°F above normal at idle, triggering aggressive timing retard (10-15 degrees) and losing 20-30% power. Mechanical fans rob 3-8 horsepower continuously, while electric fans only consume power when needed. High-CFM fans maintain lower coolant temperatures during track use, preventing heat-related detonation and preserving full power output through extended sessions.",
    sportsCarVariations: "High-performance electric fans from SPAL, Mishimoto, or Flex-a-lite flow 2,500-4,500 CFM (vs. 1,500 CFM stock) while drawing 15-25 amps. Dual fan setups provide redundancy and 5,000+ CFM total airflow. Slimline fans (2.5\"-3.5\" deep) allow more radiator clearance. Adjustable fan controllers set custom on/off temperatures (175°F on, 165°F off vs. 200°F+ stock). Reversible fans can be switched to pusher configuration. Racing applications use PWM-controlled variable-speed fans. Curved blade designs and shrouds maximize airflow efficiency."
  },
  
  "coolant": {
    name: "Engine Coolant / Antifreeze",
    category: "Cooling System",
    function: "Absorbs engine heat, prevents freezing in winter, prevents boiling in summer, and protects against corrosion.",
    location: "Circulates through engine block, cylinder head, radiator, heater core, and connecting hoses.",
    howItWorks: "Ethylene glycol or propylene glycol mixture (usually 50/50 with water) has lower freezing point (-34°F) and higher boiling point (265°F under pressure) than water. Corrosion inhibitors protect metal components. Coolant absorbs heat from engine and releases it at radiator.",
    symptomsOfFailure: [
      "Engine overheating",
      "Heater not working",
      "Rusty or brown coolant color",
      "Oily residue in coolant",
      "Sweet smell from vents",
      "Low coolant level"
    ],
    maintenanceInterval: "Traditional green: 24,000-36,000 miles or 2-3 years. Extended life (orange/pink): 100,000-150,000 miles or 5 years. Check level monthly.",
    averageCost: "$100-$200 for coolant flush (Parts: $30-$60, Labor: $70-$140)",
    difficultyLevel: "Beginner",
    relatedParts: ["Radiator", "Water Pump", "Thermostat", "Heater Core", "Coolant Hoses"],
    safetyWarnings: "Coolant is toxic - keep away from children and pets. Dispose properly. Mixing different types can cause gel formation. Never use pure water.",
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"],
    performanceImpact: "Coolant's heat transfer properties and boiling point directly affect engine's ability to maintain optimal temperature under load. Higher-quality coolants with better thermal conductivity can reduce operating temperatures by 5-10°F, preventing heat-related power loss. Degraded coolant loses corrosion inhibitors and heat transfer efficiency, allowing hot spots that cause knock and timing retard. Fresh coolant with proper mixture ratio ensures maximum heat absorption from combustion chambers and efficient heat rejection at radiator, maintaining consistent power output.",
    sportsCarVariations: "Performance coolants like Water Wetter, Evans Waterless Coolant, or Mishimoto Liquid Chill reduce surface tension for improved heat transfer (up to 20°F cooler). Water Wetter additive allows pure water use in racing (better heat transfer than glycol mix) while preventing corrosion. Waterless coolants have 370°F+ boiling points and eliminate pressure concerns. Some use distilled water with corrosion inhibitors only (no glycol) for maximum cooling in competition. Purple Ice and other additives claim 10-30°F temperature reductions. Pre-mixed coolants ensure proper 50/50 ratio for optimal performance."
  },
  
  "heater core": {
    name: "Heater Core",
    category: "Cooling System",
    function: "Transfers heat from engine coolant to cabin air for passenger heating.",
    location: "Inside dashboard, behind instrument panel.",
    howItWorks: "Small radiator-like heat exchanger. Hot engine coolant flows through core. Blower motor pushes cabin air across hot fins, warming the air. Temperature blend door controls how much air passes through heater core versus A/C evaporator.",
    symptomsOfFailure: [
      "No heat from vents",
      "Coolant leak inside vehicle (wet passenger floor)",
      "Sweet smell in cabin",
      "Foggy windshield that won't defrost",
      "Engine overheating",
      "Gurgling noise from dashboard"
    ],
    maintenanceInterval: "Should last 100,000-150,000 miles. Regular coolant flushes help prevent clogging.",
    averageCost: "$500-$1,500+ (Parts: $100-$400, Labor: $400-$1,100). Labor intensive due to dashboard removal.",
    difficultyLevel: "Advanced",
    performanceImpact: "While primarily for cabin comfort, heater core acts as supplemental heat exchanger that aids overall cooling system capacity. Clogged or bypassed heater core reduces total system cooling capacity by 8-12%, which can contribute to overheating under extreme conditions. In racing applications where cabin heat isn't needed, heater core may be bypassed to reduce coolant volume and simplify system. However, functioning heater core provides additional heat dissipation that helps maintain stable engine temperatures during extended track sessions.",
    sportsCarVariations: "Performance vehicles often use aluminum heater cores with higher efficiency than copper/brass units for better heat transfer. Some track cars bypass heater cores entirely to reduce weight (5-8 lbs), coolant volume, and potential leak points - improving response time of cooling system. Lightweight racing heater cores are available for cars that need defrost functionality. Adjustable coolant valves allow drivers to control heater core flow, reducing heat in cabin during summer track use. Some install auxiliary heater cores in custom ducting for better defrost or cockpit heating.",
    relatedParts: ["Coolant", "Heater Control Valve", "Blower Motor", "Thermostat", "Blend Door"],
    safetyWarnings: "Leaking heater core can fog windshield dangerously. Coolant on passenger floor indicates leak - repair promptly to avoid mold and electrical damage.",
    vehicleType: ["Gas", "Hybrid", "Diesel"]
  },

  // ========== FUEL SYSTEM (8 parts) ==========
  "fuel pump": {
    name: "Fuel Pump",
    category: "Fuel System",
    function: "Pumps fuel from gas tank to engine fuel rail at correct pressure for proper fuel injection.",
    location: "Inside fuel tank (electric pump) or on engine/frame (mechanical pump on older vehicles).",
    howItWorks: "Electric fuel pump has motor that spins impeller, creating pressure (40-80 PSI for port injection, 500-2,000 PSI for direct injection). Pump activates when key turns on, builds pressure before starting. Fuel flows through filter to fuel rail and injectors.",
    symptomsOfFailure: [
      "Engine won't start or hard starting",
      "Engine sputters or dies at high speed",
      "Loss of power under load or uphill",
      "Surging or hesitation",
      "Whining noise from fuel tank",
      "Check engine light (fuel pressure codes)"
    ],
    maintenanceInterval: "Should last 100,000-150,000+ miles. Keeping tank above 1/4 full helps pump longevity (fuel cools pump).",
    averageCost: "$400-$800 (Parts: $150-$400, Labor: $200-$400). Requires fuel tank drop on most vehicles.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Fuel Filter", "Fuel Injectors", "Fuel Pressure Regulator", "Fuel Tank"],
    safetyWarnings: "Work in well-ventilated area. Relieve fuel pressure before repairs. Fuel vapors are explosive. No smoking or sparks.",
    vehicleType: ["Gas", "Diesel", "Performance"],
    performanceImpact: "Adequate fuel pressure is critical for maximum power - insufficient pressure causes fuel starvation and power loss of 20-40% under load. Stock pumps typically flow 190-255 LPH (liters per hour), limiting power to 350-450 HP. Pressure drops at high RPM with worn pumps reduce injector duty cycle efficiency, causing lean conditions and detonation. High-performance pumps maintain consistent pressure at all loads, ensuring injectors receive adequate fuel for optimal combustion and preventing dangerous lean-out conditions.",
    sportsCarVariations: "Performance fuel pumps from Walbro, AEM, or DeatschWerks flow 300-450+ LPH, supporting 600-1,000+ horsepower on pump gas. E85-compatible pumps handle corrosive ethanol fuel. Dual pump setups eliminate single-point failure and provide 700+ LPH total flow for 1,200+ HP builds. In-tank pumps reduce vapor lock issues versus external pumps. High-pressure direct injection pumps (Bosch HPFP upgrades) flow 35-50% more than stock for 600+ HP on turbocharged direct injection engines. Surge tanks buffer fuel delivery during hard cornering on track cars."
  },
  
  "fuel filter": {
    name: "Fuel Filter",
    category: "Fuel System",
    function: "Removes dirt, rust, and debris from fuel before it reaches fuel injectors or carburetor.",
    location: "Along fuel line between tank and engine, or inside fuel tank as part of pump assembly.",
    howItWorks: "Fuel flows through pleated paper or synthetic filter media that traps particles as small as 10-40 microns. Clean fuel passes through to engine while contaminants remain trapped.",
    symptomsOfFailure: [
      "Hard starting",
      "Engine hesitation or stumbling",
      "Loss of power, especially uphill",
      "Engine stalling",
      "Won't start or rough running",
      "Decreased fuel economy"
    ],
    maintenanceInterval: "30,000-60,000 miles for external filters. Integrated tank filters may last 100,000+ miles or be lifetime (non-serviceable).",
    averageCost: "$50-$150 (Parts: $15-$50, Labor: $30-$100). In-tank filters cost more.",
    difficultyLevel: "Beginner",
    relatedParts: ["Fuel Pump", "Fuel Injectors", "Fuel Lines"],
    safetyWarnings: "Relieve fuel pressure before replacement. Work in ventilated area. Have fire extinguisher nearby. Fuel is flammable.",
    vehicleType: ["Gas", "Diesel", "Performance"],
    performanceImpact: "Clogged fuel filter restricts fuel flow, causing lean conditions and power loss of 15-30% under acceleration and high load. Partial restriction starves injectors, preventing proper fuel atomization and reducing combustion efficiency. Clean filter ensures maximum fuel flow to support engine's power demands, preventing hesitation and maintaining optimal air-fuel ratios. High-performance engines with aggressive fuel demands (turbo, supercharged) are especially sensitive to filter restrictions.",
    sportsCarVariations: "Performance fuel filters feature larger surface area (200-300+ square inches vs. 100 stock) and high-flow media that flow 30-50% more fuel while maintaining 10-micron filtration. Stainless steel mesh filters (Earl's, Aeromotive) are cleanable and reusable, flowing significantly more than paper filters. Pre-filter screens protect main filter and fuel pump from large debris. Racing applications use 100-micron pre-filters for maximum flow, with inline 40-micron secondary filters. Some use dual parallel filters for redundancy. AN fittings (-6 to -10 size) reduce restriction compared to OEM quick-connect fittings."
  },
  
  "fuel injectors": {
    name: "Fuel Injectors",
    category: "Fuel System",
    function: "Spray precise amount of fuel into engine intake or combustion chamber as fine mist for optimal combustion.",
    location: "Mounted in intake manifold (port injection) or cylinder head (direct injection).",
    howItWorks: "Computer-controlled solenoid valve opens for milliseconds, allowing pressurized fuel to spray through tiny nozzle. Fuel atomizes into fine mist that mixes with air. Engine computer adjusts injection duration (pulse width) based on sensors to optimize air-fuel ratio.",
    symptomsOfFailure: [
      "Rough idle or engine misfires",
      "Poor fuel economy",
      "Engine hesitation or stumbling",
      "Failed emissions test",
      "Check engine light (misfire or fuel trim codes)",
      "Fuel smell or visible fuel leak"
    ],
    maintenanceInterval: "Should last 100,000+ miles. Use quality fuel and fuel system cleaner every 30,000 miles to prevent clogging.",
    averageCost: "$150-$400 per injector (Parts: $75-$200, Labor: $75-$200). Often wise to replace all at once.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Fuel Rail", "Fuel Pump", "Fuel Pressure Regulator", "Air-Fuel Ratio Sensor"],
    safetyWarnings: "Leaking injectors can cause fire risk and dangerous lean/rich conditions. Direct injection systems operate at very high pressure - professional service recommended.",
    vehicleType: ["Gas", "Diesel", "Performance"],
    performanceImpact: "Injector flow capacity directly limits maximum horsepower output - insufficient flow causes lean conditions and power loss above certain RPM/boost levels. Stock injectors typically flow 300-450 cc/min, supporting 250-350 HP. At 80-85% duty cycle, injectors reach maximum safe operating capacity. Better atomization from quality injectors improves combustion efficiency, adding 2-5% power and improving throttle response. Clogged or unbalanced injectors create cylinder-to-cylinder variations that hurt power and smoothness.",
    sportsCarVariations: "High-flow performance injectors from Injector Dynamics, Bosch, or DeatschWerks flow 650-2,200+ cc/min, supporting 400-1,500+ HP depending on size and fuel pressure. Low-impedance (2-3 ohm) racing injectors require resistor boxes or PWM controllers. Multi-hole spray patterns improve atomization versus single-hole stock designs. E85-compatible injectors handle corrosive ethanol. Direct injection performance injectors from Bosch or Continental support 500-800+ HP. Port + direct injection setups combine both for ultimate flow and anti-knock capability. Precision-matched injector sets ensure ±1-2% flow consistency across all cylinders."
  },
  
  "fuel pressure regulator": {
    name: "Fuel Pressure Regulator",
    category: "Fuel System",
    function: "Maintains consistent fuel pressure to fuel injectors regardless of engine load or speed.",
    location: "On fuel rail or inside fuel tank (returnless systems).",
    howItWorks: "Spring-loaded diaphragm valve uses intake manifold vacuum as reference. When engine load increases (less vacuum), regulator maintains higher fuel pressure. Excess fuel returns to tank or is bypassed in returnless systems. Direct injection systems use electronic high-pressure pump control instead.",
    symptomsOfFailure: [
      "Rough idle or stalling",
      "Black smoke from exhaust (rich condition)",
      "Fuel leak from regulator",
      "Poor acceleration or hesitation",
      "Check engine light (fuel trim codes)",
      "Fuel smell or vapor in engine bay"
    ],
    maintenanceInterval: "Should last 100,000-150,000+ miles. No regular maintenance needed.",
    averageCost: "$150-$400 (Parts: $50-$200, Labor: $100-$200)",
    difficultyLevel: "Intermediate",
    relatedParts: ["Fuel Pump", "Fuel Injectors", "Fuel Rail", "Vacuum Lines"],
    safetyWarnings: "Failed regulator can cause dangerous rich or lean conditions. Fuel leak from regulator is fire hazard.",
    vehicleType: ["Gas", "Performance"],
    performanceImpact: "Proper fuel pressure regulation ensures optimal injector flow across all operating conditions. Rising-rate regulators increase pressure under boost (turbo/supercharged), adding 1 PSI fuel pressure per 1 PSI boost to maintain correct injector flow and prevent lean conditions. Static pressure affects injector flow rate - increasing base pressure from 40 to 50 PSI increases flow by 12%. Inconsistent pressure causes air-fuel ratio fluctuations that hurt power delivery smoothness and can trigger knock under load.",
    sportsCarVariations: "Adjustable fuel pressure regulators from Aeromotive, Turbosmart, or SX allow tuning base pressure from 30-80 PSI for optimal injector performance. Rising-rate FPRs (1:1 or 2:1 ratio) automatically increase fuel pressure under boost for forced induction. Bypass-style regulators eliminate returnless system restrictions. Billet aluminum housings with teflon seals handle E85 and high-pressure applications. Digital fuel pressure gauges with datalogging track pressure in real-time. Some use dual-stage regulators with electronic boost-referenced control for precise pressure mapping."
  },
  
  "fuel tank": {
    name: "Fuel Tank",
    category: "Fuel System",
    function: "Stores gasoline or diesel fuel safely and supplies fuel to engine.",
    location: "Under vehicle, typically ahead of or behind rear axle.",
    howItWorks: "Steel or plastic tank with internal baffles to prevent fuel sloshing. Fuel pump mounts inside tank. Evaporative emissions system captures fuel vapors. Tank has fill neck, level sender unit, rollover valves, and vent lines.",
    symptomsOfFailure: [
      "Visible fuel leak",
      "Fuel smell near vehicle",
      "Check engine light (EVAP codes)",
      "Fuel gauge inaccurate",
      "Rust or corrosion on metal tanks",
      "Cracks in plastic tanks"
    ],
    maintenanceInterval: "Should last vehicle lifetime. Inspect for leaks, damage, and rust regularly. Replace if damaged or rusty.",
    averageCost: "$500-$1,500+ (Parts: $300-$1,000, Labor: $200-$500+). Exhaust system and straps often need removal.",
    difficultyLevel: "Advanced",
    relatedParts: ["Fuel Pump", "Fuel Filler Neck", "Fuel Tank Straps", "EVAP System"],
    safetyWarnings: "EXTREME FIRE HAZARD. Leaking fuel tank must be repaired immediately. Never smoke near fuel tank. Drain tank before removal.",
    vehicleType: ["Gas", "Diesel", "Performance"],
    performanceImpact: "Fuel tank capacity directly affects vehicle range and weight distribution. Larger tanks add 6-8 lbs per gallon of capacity. Fuel slosh during hard cornering can uncover fuel pickup, causing fuel starvation and power loss. Baffled tanks minimize slosh, maintaining consistent fuel delivery during aggressive driving. Tank placement affects weight distribution and handling - mid-mounted tanks (like Corvette) improve weight balance versus rear-mounted tanks.",
    sportsCarVariations: "Performance fuel cells (racing fuel tanks) from ATL, Fuel Safe, or JAZ feature internal foam baffling that prevents fuel slosh during 1.5+ G cornering while allowing fuel flow. Aircraft-grade aluminum construction with reinforced seams. Bladder-style cells provide puncture resistance and prevent fuel spills in crashes. Quick-fill caps allow rapid refueling. Some use dual pickup points or surge tanks to prevent fuel starvation. Lightweight carbon fiber tanks save 20-40 lbs. Track cars may use smaller 8-12 gallon tanks to reduce weight. Fill level senders with digital displays provide precise fuel monitoring."
  },
  
  "evap system": {
    name: "EVAP System (Evaporative Emissions)",
    category: "Fuel System",
    function: "Captures fuel vapors from tank and fuel system, preventing them from escaping to atmosphere.",
    location: "Components throughout vehicle: charcoal canister usually near fuel tank, purge valve in engine bay, vent valve on tank.",
    howItWorks: "Fuel vapors from tank flow to charcoal canister which absorbs hydrocarbons. When engine runs, purge valve opens, allowing engine vacuum to draw stored vapors into intake for combustion. Vent valve and leak detection pump monitor system integrity.",
    symptomsOfFailure: [
      "Check engine light (EVAP codes P0440-P0459)",
      "Fuel smell near vehicle",
      "Hissing when opening fuel cap",
      "Difficulty fueling (pump clicks off)",
      "Failed emissions test",
      "Fuel cap won't seal or is loose"
    ],
    maintenanceInterval: "Components should last 100,000+ miles. Replace fuel cap every 50,000 miles or if damaged.",
    averageCost: "$150-$500 depending on component (Purge valve: $100-$200, Canister: $200-$400, Leak detection: $150-$300)",
    difficultyLevel: "Intermediate",
    relatedParts: ["Fuel Tank", "Fuel Cap", "Purge Valve", "Charcoal Canister", "Vent Valve"],
    safetyWarnings: "Don't ignore EVAP codes - fuel vapors are harmful and wasteful. Always tighten fuel cap until it clicks.",
    vehicleType: ["Gas", "Hybrid", "Performance"],
    performanceImpact: "EVAP purge valve operation can slightly affect idle quality and air-fuel mixture when activated. Faulty purge valve stuck open creates vacuum leak, causing rough idle and lean conditions that cost 5-10% power. Plugged canister restricts fuel tank venting, creating back-pressure that can reduce fuel pump flow by 10-15%. Performance impact is minimal when system functions properly, but failures create drivability issues and prevent optimal engine tuning.",
    sportsCarVariations: "Track/race cars often delete EVAP systems entirely to reduce weight (10-15 lbs) and complexity, though this makes vehicles illegal for street use. Performance builds may use simplified catch-can systems that vent to atmosphere. High-capacity charcoal canisters handle increased vapor loads from E85 fuel or high-temperature operation. Upgraded purge valves with higher flow rates prevent restrictive conditions. Some use aftermarket fuel caps with pressure relief for vented systems. Competition vehicles use sealed fuel cells with external venting away from driver compartment."
  },
  
  "fuel rail": {
    name: "Fuel Rail",
    category: "Fuel System",
    function: "Distributes pressurized fuel to all fuel injectors evenly.",
    location: "On top of or alongside intake manifold, connecting all injectors.",
    howItWorks: "Hollow metal tube receives fuel from pump via fuel line. Fuel rail maintains constant pressure along its length. Injectors mount in rail, receiving fuel supply. Pressure sensor and/or test port may be integrated.",
    symptomsOfFailure: [
      "Fuel leak from rail or connections",
      "Rough idle or misfires",
      "Fuel pressure fluctuations",
      "Check engine light (fuel pressure codes)",
      "Fuel smell in engine bay",
      "Multiple cylinder misfires"
    ],
    maintenanceInterval: "Should last vehicle lifetime. Inspect for leaks during injector service.",
    averageCost: "$200-$600 (Parts: $100-$350, Labor: $100-$250)",
    difficultyLevel: "Intermediate",
    relatedParts: ["Fuel Injectors", "Fuel Pressure Regulator", "Fuel Pump", "Fuel Lines"],
    safetyWarnings: "Relieve fuel pressure before removing rail. Leaking fuel rail is serious fire hazard.",
    vehicleType: ["Gas", "Performance"],
    performanceImpact: "Fuel rail volume affects fuel pressure stability and injector performance. Larger internal volume reduces pressure fluctuations when multiple injectors fire simultaneously, improving consistency. Insufficient rail diameter creates pressure drop from front to rear injectors, causing cylinder-to-cylinder air-fuel ratio imbalances that hurt power and smoothness. Quality rails maintain ±1 PSI pressure across all injector locations. Fuel rail temperature affects fuel density - excessive heat reduces volumetric efficiency by 2-5%.",
    sportsCarVariations: "Performance fuel rails from Aeromotive, Injector Dynamics, or Radium Engineering feature larger bore (0.750\"-1.00\" ID vs. 0.500\" stock) to minimize pressure drop across cylinders. Billet aluminum construction with -8 AN inlet fittings handle high-pressure and high-flow applications. Integrated fuel pressure sensors with 0-100 PSI range for datalogging. Some feature built-in fuel pulse dampeners to reduce injector noise and pressure oscillations. Anodized finishes resist corrosion from E85. Crossover fuel rails on V-configuration engines ensure equal pressure to both cylinder banks. Direct injection rails handle 2,000+ PSI safely."
  },
  
  "fuel lines": {
    name: "Fuel Lines",
    category: "Fuel System",
    function: "Transport fuel from tank to engine and return excess fuel to tank.",
    location: "Run along underside of vehicle from tank to engine.",
    howItWorks: "Steel or reinforced rubber/nylon lines carry pressurized fuel. Quick-connect fittings allow service. Lines are routed away from heat sources and secured with clips to prevent chafing.",
    symptomsOfFailure: [
      "Fuel smell near vehicle",
      "Visible fuel leak under vehicle",
      "Fuel stains on driveway",
      "Low fuel pressure",
      "Engine won't start",
      "Check engine light (fuel pressure codes)"
    ],
    maintenanceInterval: "Inspect for leaks, damage, and corrosion. Replace rubber sections every 100,000 miles or if deteriorated.",
    averageCost: "$200-$600 depending on lines and location (Parts: $50-$300, Labor: $150-$300)",
    difficultyLevel: "Intermediate",
    relatedParts: ["Fuel Pump", "Fuel Filter", "Fuel Tank", "Fuel Rail"],
    safetyWarnings: "Leaking fuel lines are extreme fire hazard. Repair immediately. Use only fuel-rated hose and clamps.",
    vehicleType: ["Gas", "Diesel", "Performance"],
    performanceImpact: "Fuel line diameter affects maximum fuel flow and pressure drop from tank to engine. Undersized lines create restriction, losing 5-10 PSI and starving injectors at high demand. Each foot of -6 AN line (3/8\" ID) at 400 HP creates ~0.3 PSI pressure drop. Rubber lines can expand under pressure, causing pressure fluctuations. Heat exposure near exhaust components causes fuel to vaporize in lines (vapor lock), causing stumbling and loss of power. Proper routing and sizing ensures consistent fuel delivery at all engine loads.",
    sportsCarVariations: "Performance fuel lines use -6 to -10 AN braided stainless steel hose with Teflon inner liner for E85 compatibility and zero expansion. Larger -8 AN lines (1/2\" ID) support 600+ HP with minimal pressure drop. Hard-anodized aluminum hardlines reduce weight and heat absorption versus steel. Earl's, Fragola, and Russell fittings provide reliable high-pressure connections. Heat shields or ceramic coating protect lines near exhaust. Dual feed lines to fuel rail ensure even distribution. Quick-disconnect couplings allow rapid fuel system servicing. Return-style systems with -6 return lines maintain consistent pressure."
  },

  // Continue with remaining systems: Ignition, Transmission, Brakes, Suspension, Electrical, Exhaust, 
  // Intake & Air, Lighting, Body & Exterior, Interior, Sensors & ADAS, Tires & Wheels, 
  // Hybrid/EV, Performance...
  
  // Due to space, I'll add key parts from each remaining system to reach 120+ total parts

  // ========== IGNITION SYSTEM (6 parts) ==========
  "spark plugs": {
    name: "Spark Plugs",
    category: "Ignition System",
    function: "Ignite compressed air-fuel mixture in combustion chamber by creating electrical spark.",
    location: "Screwed into cylinder head, one per cylinder.",
    howItWorks: "Ignition coil sends 15,000-40,000 volts through spark plug. Electricity jumps across gap between center and ground electrode, creating spark that ignites fuel mixture at precise moment.",
    symptomsOfFailure: [
      "Engine misfires",
      "Check Engine Light (P0300-P0312)",
      "Difficulty starting",
      "Poor acceleration",
      "Increased fuel consumption",
      "Rough idle"
    ],
    maintenanceInterval: "Conventional: 30,000-50,000 miles. Platinum: 60,000-100,000 miles. Iridium: 100,000-120,000 miles.",
    averageCost: "$100-$400 for set (Parts: $40-$200, Labor: $40-$200)",
    difficultyLevel: "Beginner",
    relatedParts: ["Ignition Coils", "Spark Plug Wires", "Distributor"],
    safetyWarnings: "Worn spark plugs can damage catalytic converter. Replace all plugs at once. Use proper gap specification.",
    vehicleType: ["Gas", "Hybrid", "Performance"],
    performanceImpact: "Proper spark plug selection directly affects combustion efficiency, throttle response, and maximum power output. Worn plugs with enlarged gaps misfire under boost pressure, losing 10-20% power and damaging catalytic converters. Fresh plugs with optimal gap (typically 0.028\"-0.035\" for boosted engines) ensure complete combustion, maximizing cylinder pressure and preventing detonation that robs 15+ horsepower through timing retardation.",
    sportsCarVariations: "High-performance engines use iridium or platinum plugs (NGK Iridium IX, Denso Iridium Power) with fine-wire electrodes for superior ignitability and 100,000+ mile life. Forced induction applications require one-step colder heat range plugs to prevent pre-ignition under boost. Racing spark plugs from NGK Racing or Denso feature solid copper core construction, projected insulator nose for better flame kernel exposure, and ultra-fine 0.6mm iridium center electrode. Turbo applications often use surface-gap or multi-ground electrode designs. High-output ignition systems may require specialty plugs with extended reach or specific heat ranges."
  },
  
  "ignition coils": {
    name: "Ignition Coils",
    category: "Ignition System",
    function: "Transform battery's 12 volts to 15,000-40,000 volts needed to create spark at spark plug.",
    location: "On engine, either individual coil-on-plug or coil pack serving multiple cylinders.",
    howItWorks: "Primary winding (200 turns) receives 12V from battery. When ECU cuts current, magnetic field collapse induces very high voltage in secondary winding (20,000+ turns), sending it to spark plug.",
    symptomsOfFailure: [
      "Engine misfire on specific cylinder",
      "Check Engine Light (P0351-P0362)",
      "Rough idle",
      "Difficulty starting",
      "Poor fuel economy",
      "Loss of power"
    ],
    maintenanceInterval: "80,000-120,000 miles. No regular maintenance. Replace when faulty.",
    averageCost: "$150-$300 per coil (Parts: $75-$150, Labor: $50-$150). Can add up for V6/V8.",
    difficultyLevel: "Beginner",
    relatedParts: ["Spark Plugs", "Ignition Module", "Crankshaft Position Sensor"],
    safetyWarnings: "High voltage present even with engine off. Don't touch coils while engine running. Can cause severe shock.",
    vehicleType: ["Gas", "Hybrid", "Performance"],
    performanceImpact: "Ignition coil output voltage and spark energy directly determine combustion completeness, especially in lean or high-compression conditions. Weak coils cause misfires above 6,000 RPM or under boost, losing 15-25% power. High-energy coils maintain strong spark at high cylinder pressures (150+ PSI boosted), allowing aggressive timing advance for 10-20 more horsepower without detonation. Coil dwell time affects spark duration - longer dwell builds stronger magnetic field for hotter spark.",
    sportsCarVariations: "Performance ignition coils from MSD, AEM, or Accel produce 40,000-50,000 volts (vs. 25,000-35,000 stock) with significantly higher spark energy (80-100+ millijoules vs. 40-60 mJ). High-output coil-on-plug designs eliminate spark loss from plug wires. Racing coils feature low-resistance windings for faster saturation and higher RPM capability (9,000+ RPM). Capacitor discharge ignition (CDI) systems store energy in capacitors for ultra-fast, high-energy spark ideal for boosted engines. Heat-sink equipped coils prevent thermal degradation during extended track sessions. Some systems include built-in ignition amplifiers for multi-strike capability at idle."
  },

  "distributor": {
    name: "Distributor (Older Vehicles)",
    category: "Ignition System",
    function: "Distributes high-voltage electricity from coil to correct spark plug at precise timing.",
    location: "On engine block or cylinder head, driven by camshaft or crankshaft.",
    howItWorks: "Rotating shaft spins rotor inside cap. As rotor passes each contact point, high voltage jumps to that contact, sending spark through wire to corresponding spark plug. Mechanical or vacuum advance adjusts timing based on RPM and load.",
    symptomsOfFailure: [
      "Engine won't start",
      "Rough idle or stalling",
      "Backfiring",
      "Poor acceleration",
      "Hard starting",
      "Visible arcing under cap"
    ],
    maintenanceInterval: "Cap and rotor: every 25,000-50,000 miles. Distributor itself lasts much longer.",
    averageCost: "$150-$400 (Cap/rotor: $30-$80, Full distributor: $200-$500)",
    difficultyLevel: "Intermediate",
    relatedParts: ["Spark Plugs", "Spark Plug Wires", "Ignition Coil", "Ignition Module"],
    safetyWarnings: "Moisture in cap causes misfires. Crack or carbon tracking inside cap prevents starting.",
    vehicleType: ["Gas"],
    performanceImpact: "Distributor timing advance curves determine power delivery across the RPM range. Optimal mechanical advance (typically 32-36° total) maximizes cylinder pressure rise for peak power, while excessive advance causes detonation that forces timing retardation, losing 20+ horsepower. Vacuum advance improves part-throttle efficiency and response by adding 10-15° during cruise. Worn distributor shaft bushings create timing scatter (±3-5°), causing inconsistent power output and potential detonation damage.",
    sportsCarVariations: "Performance distributors from MSD, Accel, or Mallory feature billet aluminum bodies with precision-machined shafts riding on ball bearings for zero timing scatter at 8,000+ RPM. Adjustable mechanical advance allows custom tuning of advance rate and total timing (springs/weights). Vacuum advance can be disabled or locked for WOT-optimized timing curves. MSD Pro-Billet distributors use magnetic pickup for precise triggering with high-output ignition systems. Some racing distributors eliminate vacuum advance entirely, using programmable electronic advance controlled by ECU. Cap and rotor materials use high-dielectric materials to prevent voltage leakage at extreme spark energies."
  },

  "spark plug wires": {
    name: "Spark Plug Wires / Ignition Cables",
    category: "Ignition System",
    function: "Carry high-voltage electricity from ignition coil or distributor to spark plugs.",
    location: "Running from coil/distributor to each spark plug.",
    howItWorks: "Silicone or rubber insulated wires with conductive core (carbon, wire, or spiral wound). Heavy insulation prevents voltage from arcing to ground. Resistance in wire reduces radio interference.",
    symptomsOfFailure: [
      "Engine misfires",
      "Rough idle",
      "Hard starting in wet weather",
      "Check Engine Light",
      "Visible arcing or sparking",
      "Radio interference"
    ],
    maintenanceInterval: "50,000-100,000 miles. Replace if worn, cracked, or testing shows high resistance.",
    averageCost: "$50-$150 for set (Parts: $40-$100, Labor: $50 if needed)",
    difficultyLevel: "Beginner",
    relatedParts: ["Spark Plugs", "Distributor", "Ignition Coil"],
    safetyWarnings: "Damaged wires cause misfires and can arc to ground. Replace wires one at a time to avoid mix-ups.",
    vehicleType: ["Gas"],
    performanceImpact: "Spark plug wire resistance and capacitance affect spark energy delivered to plugs. Excessive resistance (over 10,000 ohms per foot) attenuates spark energy by 20-30%, causing weak combustion and power loss. Carbon-core wires degrade over time, increasing resistance and causing misfires at high RPM or under load. Low-resistance wires ensure maximum coil energy reaches the plug gap, improving combustion efficiency and allowing leaner air-fuel ratios for 5-10 more horsepower.",
    sportsCarVariations: "Performance spark plug wires use spiral-wound conductor designs (MSD 8.5mm Super Conductor, Taylor Spiro-Pro) with resistance as low as 50 ohms per foot for minimal energy loss. Silicone insulation withstands 600°F+ temperatures near headers without breakdown. Racing wires feature Kevlar/fiberglass reinforced jackets and ultra-low capacitance (under 30 pF/ft) for crisp spark delivery at 8,500+ RPM. Solid-core metallic wires (used with shielded plug boots) eliminate all resistance for maximum spark energy but generate RF interference. Color-coded wire sets ensure correct firing order during installation. Some high-output systems use coil-near-plug designs with 2-3\" ultra-short boots to eliminate long wire runs."
  },

  "crankshaft position sensor": {
    name: "Crankshaft Position Sensor (CKP)",
    category: "Ignition System",
    function: "Monitors crankshaft rotation speed and position, allowing computer to control ignition timing and fuel injection.",
    location: "Near crankshaft pulley or flywheel/flexplate.",
    howItWorks: "Magnetic or Hall-effect sensor detects passing teeth on reluctor wheel. Generates signal showing crankshaft position and RPM. ECU uses this to determine which cylinder is firing and exact timing for spark and fuel injection.",
    symptomsOfFailure: [
      "No start or intermittent starting",
      "Engine stalling while driving",
      "Rough idle or misfires",
      "Check Engine Light (P0335-P0339)",
      "Poor acceleration",
      "Intermittent tachometer readings"
    ],
    maintenanceInterval: "Should last 150,000+ miles. No regular maintenance.",
    averageCost: "$150-$350 (Parts: $50-$150, Labor: $100-$200). Depends on accessibility.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Camshaft Position Sensor", "Ignition Coils", "ECU", "Crankshaft"],
    safetyWarnings: "Sensor failure causes immediate no-start. Intermittent failure can cause unexpected stalling in traffic - very dangerous.",
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"],
    performanceImpact: "Crankshaft position sensor accuracy determines ignition and injection timing precision. Sensor resolution (typically 60-tooth reluctor wheel with 2 missing teeth) affects timing accuracy to ±1-2 crankshaft degrees. High-RPM operation demands faster sensor response - inadequate signal quality causes timing errors that cost 5-15 horsepower above 7,000 RPM. Accurate crank position enables precise ignition timing control for maximum cylinder pressure, knock prevention, and optimal power delivery across the RPM range.",
    sportsCarVariations: "Performance crankshaft sensors use Hall-effect designs with higher-resolution reluctor wheels (up to 360-tooth) for ±0.5° timing accuracy at 9,000+ RPM. Aftermarket trigger wheels from AEM or Holley provide increased tooth count for better ECU resolution. Racing engines often use dual redundant crank sensors for failsafe operation. High-temperature sensors withstand 300°F+ environments near headers. Some performance ECUs use missing-tooth patterns optimized for faster sync acquisition during cranking. Magnetically shielded sensor cables prevent electromagnetic interference from ignition and alternator systems that can corrupt the signal at high RPM."
  },

  "camshaft position sensor": {
    name: "Camshaft Position Sensor (CMP)",
    category: "Ignition System",
    function: "Monitors camshaft position to help ECU determine cylinder firing order and optimize timing.",
    location: "Near camshaft, often in cylinder head or timing cover.",
    howItWorks: "Hall-effect or magnetic sensor detects camshaft position. Combined with crankshaft sensor data, ECU determines which cylinder is at top dead center and adjust injection/ignition timing accordingly. Critical for sequential fuel injection.",
    symptomsOfFailure: [
      "Check Engine Light (P0340-P0349)",
      "Poor fuel economy",
      "Engine runs rough or stalls",
      "Difficulty starting",
      "Hesitation or surging",
      "Loss of power"
    ],
    maintenanceInterval: "Should last 100,000-150,000+ miles. No regular maintenance.",
    averageCost: "$150-$350 (Parts: $50-$150, Labor: $100-$200)",
    difficultyLevel: "Intermediate",
    relatedParts: ["Crankshaft Position Sensor", "Camshaft", "ECU", "Ignition Coils"],
    safetyWarnings: "Faulty sensor causes poor running. Engine may run but with reduced performance and fuel economy.",
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"],
    performanceImpact: "Camshaft position sensor enables sequential fuel injection and precise valve timing control in VVT engines. Sensor accuracy determines injection timing precision - errors of 2-3 cam degrees cause suboptimal air-fuel distribution, reducing power by 5-10% and increasing emissions. Variable valve timing systems rely on cam sensor data to optimize valve overlap for maximum volumetric efficiency. Performance gains from VVT (10-20% across powerband) require accurate cam position feedback for ECU to command optimal cam phasing.",
    sportsCarVariations: "Performance camshaft position sensors feature higher-resolution Hall-effect designs for precise VVT control at 8,500+ RPM. Multi-tooth cam trigger wheels provide faster sync and more accurate valve event timing. Racing ECUs use dual cam sensors (intake and exhaust) for independent VVT control in DOHC engines, enabling aggressive cam overlap strategies. High-temperature sensors survive 250°F+ valve cover environments. Some systems integrate cam and crank sensors with crankcase-mounted pickups for simplified installation and improved reliability. Aftermarket VVT systems from COMP Cams require upgraded cam sensors with specific trigger patterns for aftermarket ECU compatibility."
  },

  // ========== TRANSMISSION & DRIVETRAIN (8 parts) ==========
  "transmission": {
    name: "Transmission (Automatic/Manual)",
    category: "Transmission & Drivetrain",
    function: "Changes gear ratios between engine and drive wheels to optimize power delivery and fuel economy.",
    location: "Bolted to back of engine, connected to driveshaft or axles.",
    howItWorks: "Automatic: Uses torque converter and planetary gears with hydraulic control. Manual: Driver selects gears using clutch and shift lever. CVT: Uses belt and pulleys for infinite gear ratios. DCT: Two clutches for seamless shifts.",
    symptomsOfFailure: [
      "Slipping gears or delayed engagement",
      "Rough or harsh shifting",
      "Transmission fluid leak",
      "Burning smell",
      "Check Engine Light (transmission codes)",
      "Grinding noise (manual)",
      "Won't shift or stuck in gear"
    ],
    maintenanceInterval: "Fluid change every 30,000-60,000 miles (varies). Some sealed 'lifetime' transmissions still benefit from fluid changes.",
    averageCost: "$1,500-$5,000+ for rebuild/replacement (Fluid service: $150-$300)",
    difficultyLevel: "Advanced",
    relatedParts: ["Torque Converter", "Transmission Fluid", "Shift Solenoids", "Clutch (Manual)"],
    safetyWarnings: "Transmission failure can leave you stranded. Never ignore slipping or harsh shifts. Regular fluid changes prevent costly failures.",
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"],
    performanceImpact: "Transmission gear ratios, shift speed, and power loss directly affect acceleration and top speed. Automatic transmissions waste 10-15% of engine power through torque converter slippage and hydraulic friction, while manuals lose only 3-5% through gear mesh friction. Slow shift times (200-400ms automatics vs. 100-150ms manuals) create power interruption during acceleration. Close-ratio gear sets keep engine in optimal powerband, improving acceleration by 0.3-0.5 seconds 0-60 MPH.",
    sportsCarVariations: "Performance automatic transmissions like ZF 8HP or Porsche PDK use multi-clutch designs for sub-100ms shifts with zero power interruption, matching or beating manual transmission efficiency. Short-throw shifters and upgraded shift linkage reduce manual shift time by 30-40%. Close-ratio gear sets from Quaife or OS Giken keep engine above 5,000 RPM between gears for maximum power delivery. Sequential gearboxes in race cars eliminate synchros for 50ms clutchless shifts. Limited-slip differentials integrated into transmission improve traction. Lightweight flywheels (12-18 lbs vs. 25-35 lbs stock) reduce rotating mass for quicker acceleration and throttle response."
  },

  "clutch": {
    name: "Clutch Assembly (Manual Transmission)",
    category: "Transmission & Drivetrain",
    function: "Connects and disconnects engine power from transmission, allowing gear changes and smooth starting from stop.",
    location: "Between engine and transmission in bellhousing.",
    howItWorks: "Friction disc (clutch disc) sandwiched between flywheel and pressure plate. When pedal released, pressure plate springs clamp disc to flywheel, transferring engine power. Pressing pedal releases clamping force, disconnecting power for shifts.",
    symptomsOfFailure: [
      "Slipping (engine revs but car doesn't accelerate)",
      "Hard to shift gears",
      "Clutch pedal stays on floor",
      "Burning smell",
      "Shuddering when engaging",
      "Grinding when shifting"
    ],
    maintenanceInterval: "60,000-100,000 miles depending on driving style. Aggressive driving wears clutch faster.",
    averageCost: "$800-$1,500 (Parts: $300-$700, Labor: $500-$800). Includes pressure plate, disc, throwout bearing.",
    difficultyLevel: "Advanced",
    relatedParts: ["Flywheel", "Clutch Master Cylinder", "Clutch Slave Cylinder", "Transmission"],
    safetyWarnings: "Slipping clutch can leave you stranded. Riding clutch pedal causes premature wear. Don't shift without fully depressing pedal.",
    vehicleType: ["Gas", "Diesel", "Performance"],
    performanceImpact: "Clutch clamping force and friction coefficient determine maximum torque capacity without slippage. Stock clutches handle 200-300 lb-ft; slippage wastes power as heat and creates inconsistent launches. Proper engagement technique with minimal slippage transfers maximum power to wheels - aggressive launches require clutch rated 50-100% above peak engine torque. Lightweight flywheels paired with performance clutches reduce drivetrain inertia, improving throttle response and allowing faster engine rev matching for downshifts.",
    sportsCarVariations: "Performance clutches from Exedy, ACT, or Clutchmasters use multi-disc designs (twin-disc, triple-disc) or upgraded organic/ceramic materials to handle 400-1,000+ lb-ft without increasing pedal effort significantly. Ceramic buttons provide extreme grip (1,500+ lb-ft capacity) but sacrifice streetability with aggressive on/off engagement. Lightweight chromoly flywheels (10-15 lbs vs. 25-35 lbs) reduce rotational inertia by 50-60%, freeing up 8-15 horsepower and allowing 1,500+ RPM/second acceleration. Hydraulic release bearings improve pedal feel and consistency. Some race applications use carbon-carbon clutches from AP Racing or Tilton with minimal weight and heat fade resistance at sustained track use."
  },

  "cv axle": {
    name: "CV Axle / Drive Axle",
    category: "Transmission & Drivetrain",
    function: "Transfers power from transmission to drive wheels while accommodating steering and suspension movement.",
    location: "Between transmission and front wheel hubs (FWD/AWD) or between differential and rear wheels.",
    howItWorks: "Constant velocity (CV) joints at each end allow shaft to flex and rotate at angles while maintaining constant speed. Inner joint handles plunging motion, outer joint handles steering angles. Shaft transmits torque to wheel hub.",
    symptomsOfFailure: [
      "Clicking noise when turning",
      "Vibration during acceleration",
      "Grease on inner wheel rim",
      "Clunking when accelerating",
      "Torn CV boot",
      "Excessive play in axle"
    ],
    maintenanceInterval: "Boots should last 80,000-120,000 miles. Inspect boots regularly. Replace immediately if torn to prevent joint damage.",
    averageCost: "$300-$800 per axle (Parts: $150-$400, Labor: $150-$400)",
    difficultyLevel: "Intermediate",
    relatedParts: ["CV Boots", "Wheel Bearing", "Transmission", "Wheel Hub"],
    safetyWarnings: "Torn CV boot allows grease to escape and dirt to enter, destroying joint quickly. Clicking noise when turning indicates worn joint - replace soon.",
    vehicleType: ["Gas", "Hybrid", "EV", "Performance"],
    performanceImpact: "CV axle strength and operating angle capacity determine maximum torque transfer and cornering capability. Stock axles handle 300-400 lb-ft; exceeding capacity causes clicking, binding, or catastrophic failure during hard launches. Operating angle affects power loss - extreme suspension travel or lowered vehicles increase CV angles, creating friction losses of 2-5% and accelerated wear. Upgraded axles maintain consistent power delivery under high-torque conditions and aggressive cornering loads without binding or failure.",
    sportsCarVariations: "Performance CV axles from Driveshaft Shop, GKN, or RCV use billet chromoly construction with larger-diameter shafts and upgraded CV joints to handle 600-1,200+ lb-ft in high-horsepower FWD/AWD applications. Tripod-style inner joints accommodate extreme suspension travel in lowered vehicles without binding. Some race axles use solid-steel shafts with upgraded boots rated for 200°F+ temperatures near exhaust. Lightened hollow axle shafts reduce unsprung weight by 3-5 lbs per corner, improving suspension response. High-angle CV joints (up to 47° vs. 35° stock) maintain power transfer in heavily modified suspensions without increased friction losses."
  },

  "driveshaft": {
    name: "Driveshaft / Propeller Shaft",
    category: "Transmission & Drivetrain",
    function: "Transmits power from transmission to rear differential (RWD/AWD) or transfer case (4WD).",
    location: "Runs from transmission/transfer case to rear differential under vehicle center.",
    howItWorks: "Hollow steel tube with universal joints (U-joints) or CV joints at each end. Splined slip yoke accommodates length changes as suspension moves. May have center support bearing on long shafts.",
    symptomsOfFailure: [
      "Vibration at certain speeds",
      "Clunking when shifting gears",
      "Squeaking noise",
      "Shuddering during acceleration",
      "U-joint play or looseness",
      "Visible damage or bent shaft"
    ],
    maintenanceInterval: "U-joints: grease every 30,000 miles (if fittings present). Inspect for play. Shaft should last vehicle lifetime if maintained.",
    averageCost: "$400-$1,200 (Parts: $200-$600, Labor: $200-$600). U-joints alone: $150-$400.",
    difficultyLevel: "Intermediate",
    relatedParts: ["U-Joints", "Center Support Bearing", "Differential", "Transmission"],
    safetyWarnings: "Failed U-joint can cause shaft to drop while driving - very dangerous. Vibration indicates imbalance or worn joints - inspect immediately.",
    vehicleType: ["Gas", "Diesel", "Performance"],
    performanceImpact: "Driveshaft balance, weight, and critical speed affect power transfer efficiency and maximum RPM capability. Imbalanced shaft creates vibrations that waste 3-7 horsepower through parasitic oscillation. Heavy 2-piece driveshafts with center bearing rob power through rotational inertia - lighter aluminum shafts reduce spinning mass by 40-60%, freeing 5-12 horsepower. Critical speed limitations (typically 4,500-6,500 RPM for stock shafts) can cause destructive resonance at high speeds.",
    sportsCarVariations: "Performance driveshafts from Dynotech, Precision Shaft, or Mark Williams use 3\"-4\" diameter seamless aluminum tubing (vs. 2.5\"-3\" steel stock) to reduce weight by 15-25 lbs while maintaining rigidity. One-piece aluminum shafts eliminate center bearing parasitic drag and increase critical speed to 7,500+ RPM. Carbon-fiber driveshafts weigh 50% less than aluminum with even higher critical speeds (10,000+ RPM) for extreme-rpm applications. CV-jointed driveshafts replace U-joints to eliminate binding and vibration at extreme operating angles. Balanced to 7,000+ RPM with precision machining and welding, eliminating vibration that robs power and causes wear."
  },

  "differential": {
    name: "Differential",
    category: "Transmission & Drivetrain",
    function: "Allows drive wheels to rotate at different speeds during turns while distributing power from driveshaft to axles.",
    location: "Center of rear axle (RWD) or front axle housing (FWD/AWD). AWD vehicles have front and rear differentials.",
    howItWorks: "Ring and pinion gears receive power from driveshaft, changing direction 90°. Spider gears allow left and right axles to spin at different speeds. In turns, outer wheel travels farther and spins faster than inner wheel.",
    symptomsOfFailure: [
      "Whining or howling noise",
      "Clunking when accelerating or decelerating",
      "Vibration",
      "Gear oil leak from differential",
      "Difficulty turning",
      "Excessive tire wear"
    ],
    maintenanceInterval: "Gear oil change every 30,000-60,000 miles. Limited-slip differentials need special fluid. Check for leaks regularly.",
    averageCost: "$1,000-$3,000+ for rebuild (Fluid change: $80-$150)",
    difficultyLevel: "Advanced",
    relatedParts: ["Driveshaft", "CV Axles", "Pinion Seal", "Differential Fluid"],
    safetyWarnings: "Low differential fluid causes rapid gear wear and failure. Differential failure can lock wheels - extremely dangerous.",
    vehicleType: ["Gas", "Diesel", "Performance"],
    performanceImpact: "Differential gear ratio and efficiency directly affect acceleration, top speed, and power delivery to wheels. Numerically higher ratios (4.10:1 vs. 3.55:1) multiply engine torque by 15-20%, improving 0-60 MPH times by 0.4-0.7 seconds but reducing top speed. Gear mesh efficiency affects power loss - worn gears waste 3-5% of engine power as heat and noise. Limited-slip differentials transfer power to the wheel with traction, preventing one-wheel peel and improving corner exit acceleration by 10-20%.",
    sportsCarVariations: "Performance differentials use optimized gear ratios (3.73:1 to 4.56:1 for drag racing, 3.23:1 to 3.55:1 for road racing/top speed) to match powerband to desired performance. Detroit Locker or ARB air lockers provide 100% lock-up for maximum traction off-road or drag racing. Torsen differentials bias torque without clutches, providing progressive lock-up through gear friction. Clutch-type LSDs from Wavetrac or Cusco use 2-way or 1.5-way designs for optimal corner entry/exit traction. Rebuilt differentials with 9\"-10\" ring gears handle 800-1,200+ lb-ft. Synthetic gear oil with friction modifiers reduces parasitic losses by 2-4%, adding 3-5 rear-wheel horsepower."
  },

  "transfer case": {
    name: "Transfer Case (4WD/AWD)",
    category: "Transmission & Drivetrain",
    function: "Distributes power from transmission to front and rear driveshafts in 4WD and AWD vehicles.",
    location: "Behind transmission, in drivetrain between front and rear driveshafts.",
    howItWorks: "Contains gears and chains/gears that split power. 4WD: driver selects 2WD, 4WD-high, or 4WD-low via shifter/switch. AWD: automatically varies power distribution based on traction needs. Low range provides torque multiplication for off-road.",
    symptomsOfFailure: [
      "Difficulty shifting into/out of 4WD",
      "Grinding noise when engaging 4WD",
      "Fluid leak from transfer case",
      "Jumpy or binding feeling in tight turns (4WD)",
      "Service 4WD warning light",
      "Vibration or unusual noise"
    ],
    maintenanceInterval: "Fluid change every 30,000-60,000 miles. Inspect for leaks.",
    averageCost: "$1,500-$4,000+ for rebuild (Fluid change: $100-$200)",
    difficultyLevel: "Advanced",
    relatedParts: ["Front Driveshaft", "Rear Driveshaft", "Transfer Case Fluid", "4WD Actuator"],
    safetyWarnings: "Don't use 4WD on dry pavement - causes binding and drivetrain damage. Transfer case failure can disable 4WD or lock up while driving.",
    vehicleType: ["Gas", "Diesel"],
    performanceImpact: "Transfer case power distribution affects traction, handling balance, and drivetrain efficiency in AWD vehicles. Fixed 50/50 splits provide maximum stability but understeer in corners. Variable torque split (30/70 to 50/50) optimizes traction for conditions while maintaining handling balance. Each driveline component adds friction - AWD systems lose 3-8% more power than RWD through additional gears, chains, and axles. Low-range gearing (typically 2.7:1) multiplies torque for extreme off-road situations or high-load towing.",
    sportsCarVariations: "Performance transfer cases from Torsen (Audi Quattro) use planetary gearsets with variable torque bias (up to 75% front or rear) for optimal traction without electronic intervention. Active AWD systems from Haldex or GKN use electronically-controlled clutch packs to vary torque split in milliseconds, optimizing for track cornering or launch traction. Chain-driven transfer cases are lighter and more efficient than gear-driven units. Some high-performance systems (Nissan GT-R, Porsche 911 Turbo) send 100% power rearward until front traction is needed, minimizing drivetrain losses. Upgraded transfer case chains and bearings handle 600-800+ lb-ft in modified AWD turbo applications."
  },

  "flywheel": {
    name: "Flywheel / Flexplate",
    category: "Transmission & Drivetrain",
    function: "Stores rotational energy, smooths engine pulses, and provides mounting surface for clutch (manual) or torque converter (automatic).",
    location: "Bolted to rear of crankshaft, between engine and transmission.",
    howItWorks: "Heavy disc uses inertia to smooth power pulses from engine cylinders. Manual: provides friction surface for clutch disc. Automatic: flexplate is lighter, has ring gear for starter, bolts to torque converter.",
    symptomsOfFailure: [
      "Grinding or rattling at idle",
      "Difficulty starting",
      "Vibration",
      "Gear clash when shifting (manual)",
      "Slipping clutch (manual)",
      "Cracked flexplate (automatic)"
    ],
    maintenanceInterval: "Manual flywheel: resurface when replacing clutch if worn. Should last 100,000+ miles. Flexplate should last vehicle lifetime.",
    averageCost: "$500-$1,200 (Parts: $100-$400, Labor: $400-$800). Usually replaced with clutch job.",
    difficultyLevel: "Advanced",
    relatedParts: ["Clutch", "Starter", "Crankshaft", "Torque Converter"],
    safetyWarnings: "Cracked flexplate can fail catastrophically, damaging transmission. Warped flywheel prevents proper clutch engagement.",
    vehicleType: ["Gas", "Diesel", "Performance"],
    performanceImpact: "Flywheel weight directly affects engine acceleration response and throttle feel. Heavy flywheels (30-45 lbs) store rotational inertia that smooths idle and maintains momentum between shifts but slow rev response by 300-500 RPM/second. Lightweight flywheels (12-18 lbs) reduce rotating mass, allowing engine to accelerate at 1,200-1,800 RPM/second for immediate throttle response and faster rev-matching during downshifts. Weight reduction frees 8-15 horsepower through reduced inertia but creates less forgiving engagement and potential idle quality degradation.",
    sportsCarVariations: "Performance flywheels from Fidanza, Clutchmasters, or ACT use chromoly steel or aluminum construction to reduce weight by 40-60% (12-18 lbs vs. 25-35 lbs stock). Single-mass flywheels eliminate dual-mass damping for direct throttle response and reduced complexity. Aluminum flywheels use steel friction surface inserts for durability with minimal weight. Some race applications use ultra-lightweight 8-10 lb flywheels for instantaneous throttle response but sacrifice street drivability. Balanced to ±1 gram to prevent vibration at 8,000+ RPM. Resurfaced or upgraded friction surfaces handle higher clamping loads from performance clutches."
  },

  "transmission fluid": {
    name: "Transmission Fluid",
    category: "Transmission & Drivetrain",
    function: "Lubricates gears, provides hydraulic pressure for shifting, cools transmission components.",
    location: "Inside transmission, circulates through valve body, gears, and cooler.",
    howItWorks: "Specialized oil with friction modifiers, detergents, and high-temp additives. ATF for automatic transmissions also acts as hydraulic fluid operating clutch packs and bands. Cooler (in radiator or separate) dissipates heat.",
    symptomsOfFailure: [
      "Burnt smell from fluid",
      "Dark or dirty fluid color",
      "Slipping gears",
      "Harsh or delayed shifts",
      "Whining or grinding noise",
      "Transmission overheating"
    ],
    maintenanceInterval: "30,000-60,000 miles for most vehicles. CVTs and some modern transmissions: 60,000-100,000 miles. Check level monthly.",
    averageCost: "$150-$300 for fluid service (Parts: $50-$100, Labor: $100-$200). Flush more expensive.",
    difficultyLevel: "Beginner",
    relatedParts: ["Transmission", "Transmission Filter", "Transmission Cooler"],
    safetyWarnings: "Low fluid causes slipping and overheating, destroying transmission. Wrong fluid type causes immediate damage. Use only specified ATF type.",
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"],
    performanceImpact: "Transmission fluid viscosity, friction modifiers, and thermal stability affect shift quality, power transfer efficiency, and component longevity. Degraded fluid increases internal friction by 15-25%, wasting 3-8 horsepower and causing harsh, delayed shifts. High-temperature operation (250°F+ during towing or racing) breaks down conventional fluids, causing clutch pack slippage and loss of hydraulic pressure. Fresh synthetic fluid with optimal friction characteristics ensures crisp shifts, maximum power transfer, and protection against thermal breakdown.",
    sportsCarVariations: "High-performance automatic transmissions use full-synthetic ATF like Amsoil Signature Series, Mobil 1 Synthetic ATF, or manufacturer-specific fluids (Honda Z1, Nissan Matic-S) formulated for extreme temperatures and shear stability. Manual transmissions benefit from specialized gear oils like Redline MT-90 or Royal Purple Synchromax that reduce shift effort and synchronizer wear. Some racing applications use lightweight ATF (5-10% reduction in viscosity) to reduce pumping losses and improve shift response. External transmission coolers maintain fluid temperatures below 200°F during sustained high-load use, preventing oxidation and maintaining optimal viscosity."
  },

  // Continue with Brake System, Suspension, Electrical, etc...
  // For brevity in this response, I'll add the performance metrics section and a few more critical parts

  // ========== BRAKE SYSTEM (7 parts) ==========
  "brake pads": {
    name: "Brake Pads",
    category: "Brake System",
    function: "Create friction against brake rotors to slow down and stop vehicle when brake pedal is pressed.",
    location: "Inside brake caliper assembly, on both sides of rotor at each wheel.",
    howItWorks: "Hydraulic pressure forces caliper pistons to squeeze pads against spinning rotor. Friction material grips rotor, converting kinetic energy into heat and slowing vehicle.",
    symptomsOfFailure: [
      "Squealing or grinding noise when braking",
      "Reduced braking performance",
      "Brake pedal vibration",
      "Brake warning light",
      "Visible wear indicator scraping rotor",
      "Vehicle pulling to one side"
    ],
    maintenanceInterval: "Every 25,000-70,000 miles depending on driving. Inspect every oil change; replace when pad thickness is 3mm or less.",
    averageCost: "$150-$300 per axle (Parts: $50-$150, Labor: $80-$150). Performance pads cost more.",
    difficultyLevel: "Beginner",
    relatedParts: ["Brake Rotors", "Brake Calipers", "Brake Fluid", "Brake Lines"],
    safetyWarnings: "Worn brake pads damage rotors and severely compromise braking. Metal-on-metal grinding is dangerous. Replace immediately.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Brake pad friction coefficient and fade resistance determine maximum deceleration force and consistency under repeated heavy braking. Stock organic pads fade above 600°F, losing 30-50% braking power after 3-4 hard stops from speed. Pad material affects cold bite (initial grip) versus hot performance - aggressive compounds grip harder when hot but require warm-up for street use. Proper bedding-in creates optimal transfer layer on rotors, maximizing friction coefficient (0.40-0.55 typical) for shortest stopping distances.",
    sportsCarVariations: "Performance brake pads from Brembo, Hawk, or Ferodo use ceramic, semi-metallic, or carbon-metallic compounds optimized for track use with operating temperatures of 800-1,400°F. Hawk DTC-60 or Ferodo DS2500 offer aggressive bite and fade resistance but require 300°F+ to function properly. Street/track pads like Hawk HP+ or EBC Yellowstuff balance cold bite with 1,200°F fade point for dual-duty use. Racing pads achieve friction coefficients of 0.50-0.60 when hot. Brake pad shims reduce noise and insulate calipers from heat. Competition-specific pads wear rotors faster but deliver consistent 1.2g+ deceleration lap after lap."
  },

  "brake rotors": {
    name: "Brake Rotors / Brake Discs",
    category: "Brake System",
    function: "Rotating disc that brake pads clamp onto to create friction and stop vehicle.",
    location: "Mounted to wheel hub, visible behind wheel spokes.",
    howItWorks: "Cast iron or composite disc bolted to hub spins with wheel. Brake pads squeeze both sides of rotor, friction slows rotation. Vented rotors have internal fins for cooling.",
    symptomsOfFailure: [
      "Pulsating brake pedal",
      "Vibration when braking",
      "Squealing or grinding noise",
      "Visible grooves or scoring on surface",
      "Blue discoloration (overheating)",
      "Cracked or warped rotor"
    ],
    maintenanceInterval: "60,000-120,000 miles or 2-3 brake pad replacements. Can be resurfaced once if thickness allows.",
    averageCost: "$200-$500 per axle (Parts: $100-$300, Labor: $100-$200)",
    difficultyLevel: "Beginner",
    relatedParts: ["Brake Pads", "Brake Calipers", "Wheel Bearings", "ABS Sensor"],
    safetyWarnings: "Warped rotors increase stopping distance. Cracked rotors can fail catastrophically. Minimum thickness stamped on rotor - don't exceed.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Rotor thermal mass, ventilation design, and metallurgy determine heat dissipation capacity and resistance to warping under extreme braking. Inadequate thermal mass causes heat buildup above 1,000°F, leading to brake fade, fluid boiling (vapor lock), and rotor warping that creates pedal pulsation. Thicker rotors with optimized internal vane patterns dissipate 20-40% more heat, maintaining consistent friction and preventing fade during sustained high-speed braking. Rotor weight affects unsprung mass - lighter rotors improve suspension response but sacrifice thermal capacity.",
    sportsCarVariations: "Performance rotors from Brembo, StopTech, or AP Racing use larger diameters (13\"-15\"+ vs. 11\"-12\" stock) and increased thickness for massive heat absorption - 50-100% more thermal mass. Two-piece floating rotors use aluminum hat with cast-iron or carbon-ceramic disc, reducing unsprung weight by 3-6 lbs per corner while allowing thermal expansion without warping. Slotted rotors evacuate pad gases and debris; drilled rotors reduce weight but crack easier. Carbon-ceramic rotors (Porsche PCCB, Ferrari CCM) weigh 50% less than iron, operate at 1,800°F+ without fade, and last 100,000+ miles but cost $8,000-$15,000 for a set. Race rotors use directional vane designs and curved vanes for maximum cooling airflow."
  },

  "brake calipers": {
    name: "Brake Calipers",
    category: "Brake System",
    function: "Houses brake pads and uses hydraulic pressure to squeeze pads against rotor.",
    location: "Mounted to suspension, straddling brake rotor.",
    howItWorks: "Hydraulic fluid pressure from master cylinder pushes piston(s) outward, forcing brake pads against rotor. Floating calipers slide on pins; fixed calipers have pistons both sides.",
    symptomsOfFailure: [
      "Brake fluid leak",
      "Stuck or seized piston",
      "Vehicle pulling when braking",
      "Uneven brake pad wear",
      "Brake drag (wheel won't spin freely)",
      "Soft or spongy brake pedal"
    ],
    maintenanceInterval: "Should last 100,000+ miles. Lubricate slider pins every brake pad change. Rebuild or replace if seized.",
    averageCost: "$300-$800 per caliper (Parts: $150-$400, Labor: $150-$400). Rebuild: $100-$250.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Brake Pads", "Brake Rotors", "Brake Fluid", "Brake Lines"],
    safetyWarnings: "Seized caliper causes brake drag, overheating, and possible fire. Leaking caliper loses braking power - repair immediately.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Caliper piston count, diameter, and clamping force directly affect braking power and modulation. Single-piston floating calipers generate uneven pad pressure, reducing effective friction area by 15-25%. Multi-piston calipers distribute force evenly across pad surface for consistent bite and linear pedal feel. Larger pistons create higher clamping force from same hydraulic pressure, improving initial bite but potentially reducing modulation. Stiff caliper bodies prevent flexing under extreme pressure (1,500+ PSI), maintaining pad-to-rotor contact for maximum friction.",
    sportsCarVariations: "Performance brake calipers from Brembo, AP Racing, or Wilwood use 4-6 piston fixed designs with opposed pistons for even pad wear and maximum clamping force. Larger pistons (40-44mm) provide aggressive bite for track use. Monoblock calipers machined from single aluminum billet are 25-40% stiffer than two-piece designs, eliminating flex at 2,000+ PSI pressures during threshold braking. Lightweight aluminum construction saves 3-7 lbs per corner versus iron. Some systems use titanium pistons to reduce heat transfer from pads to fluid, preventing boiling. Radial-mount calipers offer precise positioning and superior rigidity. Big brake kits combine larger calipers with 13\"-15\"+ rotors for 20-30% shorter stopping distances."
  },

  "brake fluid": {
    name: "Brake Fluid",
    category: "Brake System",
    function: "Hydraulic fluid that transfers force from brake pedal to brake calipers at all wheels.",
    location: "Stored in master cylinder reservoir, circulates through brake lines to calipers/wheel cylinders.",
    howItWorks: "Glycol-based incompressible fluid. Pressing brake pedal pushes fluid through lines, creating hydraulic pressure that activates brake calipers. High boiling point (DOT 3: 401°F, DOT 4: 446°F, DOT 5.1: 500°F) prevents vapor lock.",
    symptomsOfFailure: [
      "Soft or spongy brake pedal",
      "Brake pedal sinks to floor",
      "Dark or contaminated fluid",
      "Reduced braking performance",
      "Brake warning light",
      "Fluid leak visible on ground"
    ],
    maintenanceInterval: "Flush every 2-3 years or 30,000-45,000 miles. Fluid absorbs moisture over time, lowering boiling point.",
    averageCost: "$80-$150 for flush (Parts: $15-$30, Labor: $60-$120)",
    difficultyLevel: "Intermediate",
    relatedParts: ["Master Cylinder", "Brake Lines", "Brake Calipers", "ABS Module"],
    safetyWarnings: "DOT 3/4/5.1 brake fluid is hygroscopic (absorbs water), lowering boiling point and causing corrosion. Don't mix DOT types. Wipe spills immediately - damages paint.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Brake fluid boiling point determines resistance to vapor lock during extreme braking. Water absorption degrades fluid - 3% moisture lowers DOT 4 wet boiling point from 446°F dry to 311°F wet, creating compressible vapor bubbles that cause spongy pedal and brake failure at track temperatures. Fresh high-performance fluid maintains firm pedal and consistent pressure even when calipers reach 800-1,200°F during repeated heavy braking. Incompressible fluid ensures immediate pedal response and modulation for precise threshold braking.",
    sportsCarVariations: "Racing brake fluids like Motul RBF 660 (617°F dry, 400°F wet), Castrol SRF (590°F dry, 518°F wet), or AP Racing R4 (622°F dry) provide extreme thermal protection for track use. DOT 5.1 synthetic formulations resist moisture absorption better than DOT 3/4. Track drivers flush fluid every 6-12 months or before each track season to maintain boiling point. Some racing series mandate specific DOT ratings. Silicone DOT 5 fluid (non-hygroscopic) is incompatible with ABS and not recommended for performance applications. Proper fluid prevents fade during sustained downhill braking or multiple high-speed stops."
  },

  "master cylinder": {
    name: "Brake Master Cylinder",
    category: "Brake System",
    function: "Converts mechanical force from brake pedal into hydraulic pressure to operate brakes.",
    location: "Bolted to brake booster on firewall in engine bay.",
    howItWorks: "Dual-circuit design with two pistons for safety. Pressing brake pedal pushes piston rod into cylinder, forcing fluid through lines to front and rear brakes independently. Reservoir supplies fluid.",
    symptomsOfFailure: [
      "Brake pedal sinks to floor",
      "Soft or spongy pedal",
      "Brake fluid leak at master cylinder",
      "Low brake fluid level",
      "Warning light on",
      "Poor braking performance"
    ],
    maintenanceInterval: "Should last 100,000-150,000+ miles. Check fluid level monthly. Replace if leaking or internal seals fail.",
    averageCost: "$250-$550 (Parts: $100-$250, Labor: $150-$300). Requires bleeding.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Brake Booster", "Brake Fluid", "Brake Lines", "ABS Module"],
    safetyWarnings: "Master cylinder failure can result in total brake failure. Never ignore soft pedal. Check fluid level regularly.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Master cylinder bore diameter and stroke volume determine hydraulic pressure multiplication and pedal travel. Smaller bore (15/16\"-1\") creates higher pressure with less pedal travel for firm feel but requires more pedal effort. Larger bore (1-1/8\"+) moves more fluid volume to operate big brake kits but creates longer pedal travel and softer feel. Dual-circuit design maintains 50% braking if one circuit fails. Internal seals must maintain perfect seal under 1,500-2,000 PSI pressures during threshold braking without fluid bypass that creates spongy pedal.",
    sportsCarVariations: "Performance master cylinders from Wilwood, Tilton, or AP Racing feature bore sizes optimized for brake caliper piston area - proper ratio ensures firm pedal with minimal travel. Adjustable master cylinders allow bore diameter changes to fine-tune pedal feel and travel. Remote reservoirs position fluid away from engine heat, preventing boiling. Some systems use tandem master cylinders with separate front/rear bore sizes for balanced brake bias. Billet aluminum construction provides rigidity under extreme pressure. Racing applications may use balance bar systems with dual master cylinders for adjustable front-to-rear brake bias during competition."
  },

  "brake booster": {
    name: "Brake Booster (Power Brakes)",
    category: "Brake System",
    function: "Uses engine vacuum or electric pump to multiply brake pedal force, making braking easier.",
    location: "Between brake pedal and master cylinder on firewall.",
    howItWorks: "Vacuum booster: Uses engine intake vacuum and atmospheric pressure difference. Diaphragm multiplies pedal force 3-4x. Electric/hydraulic boosters used in EVs and some hybrids use electric pump for assistance.",
    symptomsOfFailure: [
      "Hard brake pedal (requires excessive force)",
      "Hissing sound when pressing pedal",
      "Engine stalling when braking",
      "Brake warning light",
      "Reduced braking assistance",
      "Check valve failure"
    ],
    maintenanceInterval: "Should last vehicle lifetime. Check valve may need replacement. Inspect vacuum hose for cracks.",
    averageCost: "$300-$700 (Parts: $150-$400, Labor: $150-$300)",
    difficultyLevel: "Intermediate",
    relatedParts: ["Master Cylinder", "Vacuum Pump", "Check Valve", "Vacuum Hose"],
    safetyWarnings: "Failed booster makes braking very difficult but not impossible. More pedal force needed. Can still stop vehicle.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel"],
    performanceImpact: "Brake booster assistance ratio (typically 3-4:1) reduces required pedal effort while maintaining precise modulation for threshold braking. Excessive boost creates over-sensitive pedal with poor feel and difficulty modulating brake pressure smoothly. Insufficient boost requires high pedal effort (80+ lbs) that causes driver fatigue and inconsistent brake application during long sessions. Proper boost level allows progressive, controllable brake pressure with 30-50 lbs pedal effort for maximum deceleration while maintaining precise feel for trail-braking into corners.",
    sportsCarVariations: "Performance brake systems often eliminate vacuum boosters entirely for maximum pedal feel and consistency - manual brakes provide direct hydraulic connection with zero lag or variability from vacuum source. Racing brake systems use 5:1 or 6:1 pedal ratio with large master cylinders to achieve adequate pressure with reasonable pedal effort. Some systems use hydraulic boosters (Hydroboost) powered by power steering pump for consistent assist independent of engine vacuum. Track-focused builds may use adjustable brake bias systems that vary front-to-rear brake force distribution (typically 60/40 to 70/30) based on vehicle loading, tire grip, and driver preference during corner entry."
  },

  "abs module": {
    name: "ABS Module (Anti-Lock Braking System)",
    category: "Brake System",
    function: "Prevents wheel lockup during hard braking by rapidly modulating brake pressure.",
    location: "Near master cylinder or on frame rail in engine bay.",
    howItWorks: "Monitors wheel speed sensors. If wheel about to lock, rapidly pulses brake pressure (10-15 times/second) to that wheel, maintaining steering control and optimal braking. Pump and valves modulate pressure.",
    symptomsOfFailure: [
      "ABS warning light on",
      "Pulsating brake pedal during normal stops",
      "Soft brake pedal",
      "ABS not activating in emergency stop",
      "Illuminated traction control light",
      "Wheel speed sensor codes"
    ],
    maintenanceInterval: "Should last vehicle lifetime. Flush brake fluid regularly to prevent internal corrosion.",
    averageCost: "$500-$1,500+ (Parts: $300-$1,000, Labor: $200-$500). Can be more for complex systems.",
    difficultyLevel: "Advanced",
    relatedParts: ["Wheel Speed Sensors", "Brake Fluid", "Master Cylinder", "Brake Lines"],
    safetyWarnings: "ABS failure means brakes still work but wheels can lock. ABS allows steering during panic stops. Don't pump ABS brakes - hold pedal down.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "ABS prevents wheel lockup, maintaining steering control and often reducing stopping distances on varied surfaces by 10-20%. System cycles brake pressure 10-15 times per second when wheel speed sensors detect impending lockup. On dry pavement with skilled drivers, threshold braking without ABS can be 5-10% shorter, but ABS prevents costly mistakes. Modern systems integrate with traction control and stability control, using individual wheel brake modulation to prevent skids and maintain vehicle control during emergency maneuvers. Slow ABS response or poor calibration can increase stopping distance versus optimal manual threshold braking.",
    sportsCarVariations: "Performance ABS systems from Bosch or Continental feature faster cycling rates (15-20 Hz), more precise pressure modulation, and sport modes that allow threshold wheel slip (5-15%) for maximum deceleration before intervening. Track-focused systems can be partially or fully disabled to allow brake lock for aggressive corner entry rotation. Some systems integrate with launch control and hill-hold functionality. Racing ABS uses individual corner brake pressure control with sophisticated algorithms that optimize each wheel's slip ratio independently. Advanced systems coordinate ABS with active differential and torque vectoring for maximum corner-exit traction. Brake-by-wire systems in modern performance EVs eliminate hydraulic connections entirely, using electric motors for instantaneous, precise brake pressure modulation."
  },

  // ========== HYBRID / EV HIGH-VOLTAGE SYSTEM (6 parts) ==========
  "hv battery": {
    name: "High-Voltage Battery Pack",
    category: "Hybrid / EV High-Voltage System",
    function: "Stores electrical energy to power electric motor(s) for propulsion.",
    location: "Under rear seat, in cargo floor, or under vehicle center tunnel. Large flat pack in EVs.",
    howItWorks: "Lithium-ion cells (200-400V hybrids, 400-800V EVs) arranged in modules. Battery Management System monitors cell voltage and temperature. Cooling system maintains optimal temperature. Charging replenishes from wall charger, regenerative braking, or engine (hybrids).",
    symptomsOfFailure: [
      "Reduced electric range",
      "Hybrid system warning",
      "Unable to charge or slow charging",
      "Reduced power",
      "Battery overheating warnings",
      "Check hybrid system message",
      "Capacity loss",
      "Individual cell failures"
    ],
    maintenanceInterval: "Hybrid: 8-10 years or 100,000-150,000 miles. EV: 8-15 years or 100,000-200,000 miles. Capacity degrades 2-3% per year.",
    averageCost: "Hybrid: $2,000-$8,000. EV: $5,000-$20,000+. Warranty coverage reduces cost. Refurbished available.",
    difficultyLevel: "Advanced",
    relatedParts: ["Inverter", "Battery Management System", "DC-DC Converter", "Cooling System"],
    safetyWarnings: "CRITICAL: High voltage can kill. Only trained technicians. Orange cables indicate high voltage. Damaged battery can cause thermal runaway (fire). Water damage catastrophic.",
    vehicleType: ["Hybrid", "EV"],
    performanceImpact: "Battery capacity, power output capability, and internal resistance determine acceleration performance and sustained power delivery. Higher voltage systems (800V vs. 400V) reduce current for same power, minimizing resistive losses and allowing faster charging (350kW+). Battery thermal management maintains optimal temperature (68-86°F) for maximum power output - cold batteries limit power by 30-50%, hot batteries trigger thermal protection. C-rate capability determines maximum discharge - performance batteries sustain 3-5C discharge (300-500kW from 100kWh pack) for repeated acceleration runs without voltage sag or overheating.",
    sportsCarVariations: "Performance EVs use high-nickel NCM or NCA lithium-ion chemistry for maximum energy density (250-300 Wh/kg) and power output. Tesla Model S Plaid uses 100kWh battery with ~600kW continuous discharge capability. Porsche Taycan Turbo S uses 800V architecture with 93kWh battery capable of 560kW+ sustained output and 270kW DC fast charging. Racing EVs may use lighter, more powerful cylindrical cells (21700 or 4680 format) with advanced cooling. Some performance applications use silicon-anode or solid-state batteries for improved power density. Active liquid cooling with chillers maintains optimal temperature during track use. Battery preconditioning warms/cools pack before high-power charging or track session."
  },

  "electric motor": {
    name: "Electric Traction Motor",
    category: "Hybrid / EV High-Voltage System",
    function: "Converts electrical energy from battery into mechanical energy to propel vehicle. Also functions as generator during regenerative braking.",
    location: "Front motor bay, rear axle, or both (AWD). Directly connected to drive axle or through reduction gear.",
    howItWorks: "Permanent magnet synchronous motor or AC induction motor. Stator windings create rotating magnetic field when energized with 3-phase AC from inverter. Rotor with magnets follows field, creating torque. Instant torque at zero RPM. During braking, motor generates electricity to recharge battery.",
    symptomsOfFailure: [
      "Loss of power",
      "Unusual whining or grinding",
      "Vibration during acceleration",
      "Reduced regenerative braking",
      "Overheating motor",
      "Burning smell",
      "Check motor system warning",
      "Coolant leak from motor"
    ],
    maintenanceInterval: "Should last 200,000-300,000+ miles. No routine maintenance except coolant changes. No brushes or transmission to maintain.",
    averageCost: "$3,000-$10,000+ (Parts: $2,000-$7,000, Labor: $1,000-$3,000)",
    difficultyLevel: "Advanced",
    relatedParts: ["Inverter", "High-Voltage Battery", "Reduction Gear", "Motor Cooling System"],
    safetyWarnings: "High voltage and current. Strong magnetic fields. Only qualified EV technicians. Motor failure can cause sudden power loss - coast to safe stop.",
    vehicleType: ["Hybrid", "EV"],
    performanceImpact: "Motor power output, torque delivery, and efficiency determine acceleration and top speed. Electric motors produce instant maximum torque from 0 RPM, eliminating turbo lag and transmission shift delays for immediate throttle response. Permanent magnet motors achieve 95-97% efficiency, converting nearly all electrical energy to mechanical power with minimal heat loss. Higher RPM capability (15,000-20,000+ RPM) allows compact, lightweight motors - Tesla Model 3 motor weighs ~75 lbs yet produces 450+ HP peak. Regenerative braking efficiency (70-80%) recovers kinetic energy during deceleration, extending range and reducing brake wear by 50-70%.",
    sportsCarVariations: "Performance electric motors use permanent magnet synchronous designs with rare-earth magnets (neodymium) for maximum power density - 2-3 HP per pound versus 0.5-1 HP/lb for gas engines. Tesla Model S Plaid uses tri-motor setup (two rear, one front) producing 1,020 HP combined with precise torque vectoring. Porsche Taycan motors spin to 16,000 RPM with two-speed transmission on rear axle for acceleration and efficiency. Hairpin winding stator construction improves copper fill factor by 30-40% versus traditional round wire, increasing power density. Liquid cooling with ATF or dedicated coolant maintains optimal temperature during sustained high-output track use. Some racing motors use carbon fiber rotor sleeves to withstand extreme centrifugal forces at 20,000+ RPM."
  },

  "inverter": {
    name: "Power Inverter",
    category: "Hybrid / EV High-Voltage System",
    function: "Converts DC battery power to 3-phase AC to drive electric motor. Also converts AC from motor to DC during regenerative braking.",
    location: "Integrated with motor or separate unit in motor compartment.",
    howItWorks: "IGBT (Insulated Gate Bipolar Transistor) switches rapidly (thousands of times per second) to create 3-phase AC waveform from DC battery voltage. Controls motor speed and torque by varying frequency and voltage. Also rectifies AC to DC during regeneration.",
    symptomsOfFailure: [
      "Loss of electric drive",
      "Reduced power or acceleration",
      "Check hybrid/EV system warning",
      "Overheating",
      "No regenerative braking",
      "High-pitched whining noise",
      "Fault codes"
    ],
    maintenanceInterval: "Should last vehicle lifetime. Cooling system maintenance critical. No regular service needed.",
    averageCost: "$2,000-$8,000+ (Parts: $1,500-$6,000, Labor: $500-$2,000)",
    difficultyLevel: "Advanced",
    relatedParts: ["Electric Motor", "High-Voltage Battery", "Power Electronics Cooling", "DC-DC Converter"],
    safetyWarnings: "EXTREME HIGH VOLTAGE. Lethal current. Orange cables and inverter housing indicate danger. Only certified HV technicians.",
    vehicleType: ["Hybrid", "EV"],
    performanceImpact: "Inverter switching frequency and power handling determine motor control precision and maximum power output. Higher switching frequencies (10-20 kHz) provide smoother torque delivery and reduced motor noise but increase switching losses. Silicon carbide (SiC) IGBTs switch faster with 50% lower losses than silicon, improving efficiency by 2-3% and reducing cooling requirements. Inverter thermal management is critical - overheating triggers power limiting that reduces acceleration by 30-50%. Advanced control algorithms optimize motor efficiency across entire speed range, maximizing range and performance.",
    sportsCarVariations: "High-performance inverters use silicon carbide (SiC) MOSFETs or IGBTs for superior thermal performance and efficiency - Tesla Model 3 SiC inverter handles 350kW continuous with 98%+ efficiency. Tri-motor setups require three independent inverters synchronized for torque vectoring and launch control. Racing inverters feature oversized cooling with liquid-to-air heat exchangers to maintain full power during 20+ minute track sessions. Some systems use dual inverters per motor for redundancy and even higher power capability (600kW+ per motor). Advanced algorithms implement field-weakening for high-speed operation and regenerative braking optimization. Programmable inverters allow custom torque maps for different drive modes (Comfort, Sport, Track)."
  },

  "dc-dc converter": {
    name: "DC-DC Converter",
    category: "Hybrid / EV High-Voltage System",
    function: "Converts high-voltage battery power (200-800V) down to 12V to power conventional electrical systems and charge 12V battery.",
    location: "Near high-voltage battery or in motor compartment.",
    howItWorks: "Solid-state converter steps down HV DC to 12V DC. Replaces alternator function in EVs. Supplies power to lights, radio, computers, and charges 12V accessory battery. Isolated design prevents HV from reaching 12V system.",
    symptomsOfFailure: [
      "Dead 12V battery",
      "Electrical accessories not working",
      "Warning lights on dash",
      "Vehicle won't start (even with HV battery charged)",
      "12V battery not charging",
      "Fault codes"
    ],
    maintenanceInterval: "Should last vehicle lifetime. No regular maintenance.",
    averageCost: "$800-$2,500 (Parts: $500-$1,500, Labor: $300-$1,000)",
    difficultyLevel: "Advanced",
    relatedParts: ["High-Voltage Battery", "12V Battery", "Electrical System", "Inverter"],
    safetyWarnings: "High voltage input. Only HV-certified technicians. Failure can leave you stranded even with charged HV battery.",
    vehicleType: ["Hybrid", "EV"],
    performanceImpact: "DC-DC converter power rating determines maximum electrical accessory load without impacting propulsion performance. Undersized converters (1.5-2kW) limit simultaneous use of HVAC, heated seats, and audio system, forcing compromises that affect comfort during spirited driving. Higher-capacity converters (3-5kW) ensure full electrical system support without affecting motor power availability. Converter efficiency (typically 90-95%) affects overall vehicle efficiency - inefficient conversion wastes battery energy as heat. Reliable converter operation is critical as failure disables all 12V systems including displays, power steering, and brake boosters in some EVs.",
    sportsCarVariations: "Performance EVs use high-capacity DC-DC converters (4-6kW) to support extensive electrical loads including high-powered audio systems, active aerodynamics, heated/cooled seats, and multiple computer systems without compromising propulsion power. Some systems use redundant converters for failsafe operation during competition. Lightweight, compact designs using SiC semiconductors reduce weight by 30-40% versus silicon-based units. Advanced thermal management with liquid cooling maintains efficiency during sustained high-load operation. Racing applications may use separate converters for critical systems (steering, brakes, telemetry) versus non-essential accessories for improved reliability."
  },

  "charge port": {
    name: "Charge Port / Charging Inlet",
    category: "Hybrid / EV High-Voltage System",
    function: "Provides connection point for external charger to recharge high-voltage battery.",
    location: "Front fender, rear quarter panel, or front grille area.",
    howItWorks: "Weatherproof connector with safety interlocks. Level 1 (120V household): 3-5 miles of range per hour. Level 2 (240V): 12-60 miles range per hour. DC Fast Charging: 100-300+ miles range per hour. Vehicle communicates with charger for safe power delivery.",
    symptomsOfFailure: [
      "Won't charge or slow charging",
      "Charger won't connect or lock",
      "Damaged or corroded pins",
      "Water intrusion",
      "Door won't open/close",
      "Charge fault warning"
    ],
    maintenanceInterval: "Inspect for damage and corrosion. Keep clean and dry. No regular maintenance.",
    averageCost: "$300-$1,200 (Parts: $200-$800, Labor: $100-$400)",
    difficultyLevel: "Intermediate",
    relatedParts: ["Onboard Charger", "High-Voltage Battery", "Charge Port Door", "Charging Cable"],
    safetyWarnings: "High voltage when charging. Don't force connector. Water damage can cause short circuit. Use only compatible chargers.",
    vehicleType: ["Hybrid", "EV"],
    performanceImpact: "Charge port design and connector type determine maximum charging speed and convenience. CCS (Combined Charging System) supports up to 350kW DC fast charging, adding 200+ miles range in 15-20 minutes for quick turnaround between driving sessions. Tesla Supercharger V3 delivers up to 250kW for rapid charging during road trips. Proper thermal management in charge port prevents overheating at high power levels that would trigger charging speed reduction. Port location affects charging convenience - front-mounted ports simplify parking at chargers but may interfere with aerodynamics.",
    sportsCarVariations: "Performance EVs feature CCS Combo or proprietary high-power charge ports supporting 250-350kW DC fast charging for minimal downtime. Porsche Taycan uses 800V architecture with 270kW peak charging, adding 60 miles range in 5 minutes. Some racing EVs use custom high-current connectors supporting 400-500kW for pit-stop-style rapid charging. Liquid-cooled charge cables and ports prevent thermal throttling during sustained high-power charging. Charge port heating prevents connector freezing in cold weather for reliable connection. Automated charge port doors with power latching improve convenience and weather sealing."
  },

  "onboard charger": {
    name: "Onboard Charger (OBC)",
    category: "Hybrid / EV High-Voltage System",
    function: "Converts AC power from wall outlet/charging station to DC to charge high-voltage battery.",
    location: "Near battery pack or in motor compartment.",
    howItWorks: "Rectifies and regulates AC (Level 1/2) to proper DC voltage for battery charging. Power level typically 3.3kW to 19.2kW. Battery Management System controls charging rate, voltage, and temperature. DC Fast Charging bypasses OBC, feeding DC directly to battery.",
    symptomsOfFailure: [
      "Won't charge from AC (Level 1/2)",
      "Slow charging speeds",
      "Charge fault codes",
      "Overheating during charging",
      "AC charging not working but DC fast charging works",
      "Blown fuse"
    ],
    maintenanceInterval: "Should last vehicle lifetime. No regular maintenance.",
    averageCost: "$1,000-$3,500 (Parts: $700-$2,500, Labor: $300-$1,000)",
    difficultyLevel: "Advanced",
    relatedParts: ["Charge Port", "High-Voltage Battery", "Battery Management System"],
    safetyWarnings: "High voltage AC and DC. Only qualified technicians. Failure to charge can strand you.",
    vehicleType: ["Hybrid", "EV"],
    performanceImpact: "Onboard charger power rating determines AC charging speed - critical for daily charging convenience. 7.2kW chargers add ~25-30 miles range per hour on 240V Level 2, while 11kW+ chargers add 40-50 miles/hour for faster overnight charging. Higher-power chargers reduce charging time by 30-50%, allowing shorter charging stops or later plug-in times. Charger efficiency (typically 92-96%) affects overall charging cost and heat generation. Reliable charging is essential for maintaining battery state-of-charge for optimal performance and longevity.",
    sportsCarVariations: "Performance EVs feature high-power onboard chargers (11-19.2kW) for rapid AC charging - Porsche Taycan's 11kW three-phase charger fully charges 93kWh battery in 8-9 hours versus 12-15 hours with standard 7.2kW charger. Dual-charger setups double charging speed when connected to high-power AC sources. Some systems support vehicle-to-load (V2L) functionality using bidirectional charger to power external devices or home during outages. Advanced chargers integrate with battery thermal management to precondition battery before charging for optimal charge acceptance. Lightweight, compact charger designs using SiC semiconductors reduce weight by 20-30% while improving efficiency to 97-98%."
  },

  // ========== PERFORMANCE & SPORTS CAR SYSTEMS (6 parts) ==========
  "turbocharger": {
    name: "Turbocharger",
    category: "Performance & Sports Car Systems",
    function: "Uses exhaust gases to spin turbine that compresses intake air, forcing more air into engine for increased power.",
    location: "Bolted to exhaust manifold.",
    howItWorks: "Exhaust gases spin turbine wheel (up to 150,000 RPM), connected to compressor wheel via shaft. Compressor compresses intake air (boost), forcing more oxygen into cylinders. More air + fuel = more power. Intercooler cools compressed air for denser charge.",
    symptomsOfFailure: [
      "Loss of boost pressure and power",
      "Blue or gray smoke from exhaust",
      "Loud whining or grinding noise",
      "Check engine light (boost pressure codes)",
      "Excessive oil consumption",
      "Turbo lag or slow spool-up"
    ],
    maintenanceInterval: "100,000-150,000 miles with proper maintenance. Use quality oil. Let engine idle before shutdown to cool turbo. Warm up before hard acceleration.",
    averageCost: "$1,200-$4,000+ (Parts: $800-$2,500, Labor: $400-$1,500). OEM turbos cost more.",
    difficultyLevel: "Advanced",
    relatedParts: ["Intercooler", "Wastegate", "Blow-Off Valve", "Turbo Oil Lines", "Exhaust Manifold"],
    safetyWarnings: "Turbo oil starvation causes rapid failure. Failed turbo can send metal shards into engine. Boost leaks reduce performance. Overboost can damage engine.",
    vehicleType: ["Gas", "Diesel", "Performance"],
    performanceImpact: "Turbocharger boost pressure directly multiplies engine power output - each PSI of boost adds approximately 6-8% more power. Stock turbos on performance cars produce 8-15 PSI (200-300 HP), while upgraded turbos can deliver 20-35+ PSI (400-800+ HP) with supporting modifications. Turbo efficiency affects power and heat generation - efficient turbos (70-80% efficiency) compress air with minimal temperature rise, while inefficient units create excess heat requiring larger intercoolers. Turbo lag (time to spool) affects throttle response - smaller turbos spool quickly (2,000-3,000 RPM) but limit top-end power, larger turbos provide massive power but spool slowly (3,500-5,000+ RPM).",
    sportsCarVariations: "Performance turbochargers from Garrett, BorgWarner, or Precision Turbo use advanced billet compressor wheels and ceramic ball bearings for quicker spool and higher efficiency. Twin-scroll turbos separate exhaust pulses for reduced lag and improved low-end torque. Variable geometry turbos (VGT) adjust blade angle for optimal response across RPM range. Upgraded turbos feature larger compressor/turbine wheels (62mm-76mm+ vs. 48-55mm stock) flowing 600-1,000+ CFM for 600-1,200 HP capability. Anti-surge compressor housings prevent efficiency-robbing compressor surge. Water/methanol injection cools intake charge by 100-150°F, preventing detonation at high boost. Twin-turbo setups use smaller turbos for responsive spool while maintaining high power output."
  },

  "intercooler": {
    name: "Intercooler",
    category: "Performance & Sports Car Systems",
    function: "Cools compressed air from turbocharger or supercharger before it enters engine, increasing air density and power.",
    location: "Front of vehicle behind bumper (air-to-air) or in engine bay with coolant lines (air-to-water).",
    howItWorks: "Air-to-air: Compressed hot air flows through intercooler fins. Ambient air passing through cools it. Air-to-water: Coolant absorbs heat from compressed air, then coolant is cooled by dedicated radiator.",
    symptomsOfFailure: [
      "Reduced boost pressure",
      "Loss of power",
      "Overheating intake air",
      "Boost leaks (damaged intercooler)",
      "Poor fuel economy",
      "Detonation or knock"
    ],
    maintenanceInterval: "Inspect for damage and boost leaks. Clean external fins. Should last vehicle lifetime unless damaged.",
    averageCost: "$400-$1,500 (Parts: $250-$1,000, Labor: $150-$500)",
    difficultyLevel: "Intermediate",
    relatedParts: ["Turbocharger", "Supercharger", "Intercooler Pipes", "Throttle Body"],
    safetyWarnings: "Boost leaks reduce power and can cause lean condition. Damaged intercooler allows debris into engine.",
    vehicleType: ["Performance"],
    performanceImpact: "Intercooler effectiveness determines intake charge density and detonation resistance. Cooling compressed air from 200-250°F down to 100-120°F increases air density by 20-30%, adding 30-50 horsepower in high-boost applications (15+ PSI). Poor intercooler efficiency allows intake temps to reach 180°F+, causing timing retardation and power loss of 40-80 HP to prevent detonation. Core volume and airflow determine heat rejection capacity - undersized intercoolers heat-soak after 2-3 pulls, losing effectiveness. Pressure drop through intercooler affects boost response - excessive restriction (3+ PSI drop) slows turbo spool and reduces peak boost.",
    sportsCarVariations: "Performance intercoolers from Mishimoto, Garrett, or PWR use bar-and-plate or tube-and-fin cores with 3-4\" thickness (vs. 2-2.5\" stock) for 40-60% more cooling capacity. Larger end tanks improve flow distribution across core face. Air-to-water intercoolers use ice water in reservoir for 60-90°F intake temps during drag racing - 100+ HP gains on high-boost applications but require ice refills. Front-mount intercoolers position core in direct airflow for maximum cooling but increase piping length (minor lag penalty). Top-mount intercoolers minimize piping for quick spool but receive engine bay heat. Racing intercoolers spray water/meth on core fins during acceleration for additional 40-80°F temperature drop."
  },

  "supercharger": {
    name: "Supercharger",
    category: "Performance & Sports Car Systems",
    function: "Belt-driven air compressor that forces more air into engine for immediate power increase without turbo lag.",
    location: "Mounted on engine, driven by serpentine belt.",
    howItWorks: "Roots, twin-screw, or centrifugal compressor driven directly by crankshaft via belt. Spins at 2-3x crankshaft speed, compressing intake air. Provides instant boost (no lag) but consumes engine power to drive. Often makes distinctive whine.",
    symptomsOfFailure: [
      "Loss of power or boost",
      "Loud squealing or grinding noise",
      "Belt slipping or breaking",
      "Overheating",
      "Oil leaks from supercharger",
      "Check engine light (boost codes)"
    ],
    maintenanceInterval: "Supercharger oil change: 30,000-50,000 miles (Roots/twin-screw). Belt inspection regularly. Centrifugal types often sealed.",
    averageCost: "$2,000-$6,000+ for rebuild/replacement (Service: $200-$500)",
    difficultyLevel: "Advanced",
    relatedParts: ["Intercooler", "Supercharger Belt", "Bypass Valve", "Supercharger Oil"],
    safetyWarnings: "Belt failure disables supercharger and may damage engine accessories. Overboost can destroy engine. Use proper octane fuel.",
    vehicleType: ["Performance"],
    performanceImpact: "Supercharger boost pressure and efficiency determine instantaneous power increase and parasitic losses. Unlike turbos, superchargers provide instant boost from idle but consume 40-80 horsepower to drive, reducing net power gain. Positive-displacement superchargers (Roots, twin-screw) make 5-10 PSI boost across entire RPM range, adding 50-70% more power (300 HP to 450-500 HP). Centrifugal superchargers build boost with RPM like turbos but without lag, producing peak boost (10-15 PSI) at high RPM for 60-100% power increase. Efficiency affects heat generation - inefficient Roots blowers create significant heat requiring large intercoolers, while efficient twin-screw units run cooler.",
    sportsCarVariations: "High-performance superchargers from Whipple, Magnuson, or ProCharger dramatically increase power output. Whipple 2.9L twin-screw superchargers produce 12-15 PSI with 70%+ efficiency, adding 250-350 HP to V8 engines while maintaining streetability. Larger pulley ratios increase boost but risk belt slippage - performance serpentine belts handle higher loads. Centrifugal superchargers from ProCharger or Vortech spin to 50,000+ RPM with internal step-up gearing, producing 8-18 PSI and 300-500 HP gains with excellent efficiency. Bypass valves prevent compressor surge during deceleration. Racing applications use oversized superchargers with 18-25+ PSI for 800-1,500 HP but sacrifice low-end drivability. Intercooled setups reduce intake temps by 100-150°F for safe operation at high boost levels."
  },

  "limited slip differential": {
    name: "Limited-Slip Differential (LSD)",
    category: "Performance & Sports Car Systems",
    function: "Allows wheels to rotate at different speeds while limiting speed difference, improving traction and handling.",
    location: "In rear differential housing (RWD) or front differential (FWD performance cars).",
    howItWorks: "Clutch-type: Clutch packs engage when wheels speed differ, transferring power to slower wheel. Viscous: Silicone fluid thickens with shear, coupling wheels. Torsen: Uses gears to bias torque automatically. Electronic: Uses brakes to simulate LSD effect.",
    symptomsOfFailure: [
      "Wheel hop or tire chirp in turns",
      "One wheel spin under acceleration",
      "Chattering or clunking in turns",
      "Noise from differential",
      "Poor traction",
      "Differential fluid smell"
    ],
    maintenanceInterval: "Clutch-type: Friction modifier additive in fluid changes every 30,000-60,000 miles. Other types: Standard diff maintenance.",
    averageCost: "$800-$2,500 (Parts: $400-$1,500, Labor: $400-$1,000)",
    difficultyLevel: "Advanced",
    relatedParts: ["Differential", "Differential Fluid", "CV Axles", "Ring & Pinion"],
    safetyWarnings: "Wrong fluid or no friction modifier causes chatter and wear. LSD improves performance but can cause oversteer if inexperienced.",
    vehicleType: ["Performance"],
    performanceImpact: "Limited-slip differential lock-up percentage determines traction and power delivery. Open differentials send 100% power to slipping wheel, wasting power during launches and corner exits. LSDs bias power to gripping wheel, improving acceleration by 15-25% in low-traction conditions and enabling aggressive corner-exit throttle application. Lock-up percentage affects handling balance - high lock (70-90%) maximizes traction but can cause understeer or snap oversteer, while progressive lock (40-60%) balances traction with predictable handling. Proper diff setup allows 200+ HP increases to be effectively transferred to pavement.",
    sportsCarVariations: "Performance LSDs from Wavetrac, Cusco, or OS Giken use aggressive clutch-pack or gear-driven designs for optimal traction. Wavetrac helical diffs provide 70-80% lock-up through gear friction without clutches, eliminating maintenance and chatter. Cusco 1.5-way or 2-way clutch LSDs offer 60-90% lock under power with adjustable preload for different driving styles - 1.5-way provides lock on acceleration but freewheels on deceleration, 2-way locks both ways for maximum control. Plate counts determine aggression - 12-24 plate diffs handle 600-1,000 lb-ft. Detroit Lockers provide 100% lock for drag racing, maximizing launch traction but sacrificing street drivability. Proper break-in and synthetic diff fluid with friction modifier ensure longevity. Adjustable preload allows tuning lock characteristics for specific tire compounds and track conditions."
  },

  "performance exhaust": {
    name: "Performance Exhaust System",
    category: "Performance & Sports Car Systems",
    function: "Reduces exhaust backpressure to increase horsepower, torque, and engine sound while maintaining emissions compliance.",
    location: "From exhaust manifold to tailpipe, underneath vehicle.",
    howItWorks: "Larger diameter pipes, high-flow catalytic converters, performance mufflers, and mandrel bends reduce restriction. Allows exhaust gases to exit faster, improving scavenging and cylinder filling. Active exhausts use valves to adjust sound/flow.",
    symptomsOfFailure: [
      "Exhaust leaks (hissing or roaring)",
      "Rattling or vibration",
      "Check engine light (O2 sensor codes)",
      "Failed emissions test",
      "Excessive drone or noise",
      "Hanging or damaged components"
    ],
    maintenanceInterval: "Inspect annually for leaks, rust, and damage. Stainless steel systems last much longer than aluminized steel.",
    averageCost: "$500-$3,000+ (Parts: $400-$2,500, Labor: $100-$500)",
    difficultyLevel: "Intermediate",
    relatedParts: ["Exhaust Manifold", "Catalytic Converter", "O2 Sensors", "Exhaust Hangers"],
    safetyWarnings: "Catless or straight-pipe exhausts illegal in most areas. Ensure emissions compliance. Exhaust leaks can cause CO poisoning.",
    vehicleType: ["Performance"],
    performanceImpact: "Exhaust system backpressure directly limits engine breathing and power output. Stock exhaust systems create 3-8 PSI backpressure, costing 15-35 horsepower through restricted flow. Performance exhausts with larger diameter piping (2.5\"-3\"+ vs. 2-2.25\" stock) and high-flow catalytic converters reduce backpressure to under 2 PSI, freeing 10-25 HP naturally aspirated or 20-40 HP turbocharged. Proper header design with tuned primary lengths creates exhaust scavenging that pulls intake charge into cylinders, improving volumetric efficiency by 5-10% for additional power. Resonance tuning optimizes power delivery - long tube headers favor top-end power, shorty headers improve mid-range torque.",
    sportsCarVariations: "Performance exhaust systems from Borla, Akrapovič, or Milltek use mandrel-bent stainless or titanium tubing with optimized diameter (3\"-3.5\"+) and high-flow catalytic converters (200-cell vs. 600-cell stock) for minimal restriction. Long-tube headers replace restrictive manifolds with tuned-length primaries (28\"-36\"), adding 15-30 HP. X-pipes or H-pipes between banks balance exhaust pulses and improve scavenging for 5-10 HP gains. Titanium exhausts save 20-40 lbs while withstanding 1,800°F+ temperatures. Active exhaust valves electronically adjust sound and flow - closed for quiet cruise, open for maximum flow and aggressive sound. Racing exhausts eliminate catalytic converters (off-road only) for an additional 15-25 HP but fail emissions testing. Proper tuning required after exhaust modifications to optimize air-fuel ratios."
  },

  "performance ecu tune": {
    name: "ECU Tune / Performance Calibration",
    category: "Performance & Sports Car Systems",
    function: "Modifies engine computer software to optimize fuel, timing, boost, and other parameters for increased power and performance.",
    location: "Software modification to Engine Control Unit (ECU).",
    howItWorks: "Custom calibration adjusts fuel injection timing/quantity, ignition timing, boost pressure limits, rev limiter, transmission shift points. Can unlock hidden power, optimize for specific modifications (exhaust, intake, turbo). Handheld tuner, laptop flash, or remote tune.",
    symptomsOfFailure: [
      "Check engine light from over-advanced timing",
      "Detonation or engine knock",
      "Poor drivability or stalling",
      "Increased fuel consumption",
      "Transmission shifting issues",
      "Limp mode activation"
    ],
    maintenanceInterval: "Update tune when major modifications made. Re-flash to stock before dealer warranty service. Monitor AFR and knock.",
    averageCost: "$400-$2,000+ (Handheld tuner: $400-$800, Custom dyno tune: $800-$2,000+)",
    difficultyLevel: "Advanced",
    relatedParts: ["ECU", "Wideband O2 Sensor", "Turbocharger/Supercharger", "Fuel Injectors"],
    safetyWarnings: "Bad tune can destroy engine. Use reputable tuner. Monitor air-fuel ratio. May void warranty. Emissions compliance varies by location.",
    vehicleType: ["Performance"],
    performanceImpact: "ECU calibration directly controls ignition timing, fuel delivery, and boost pressure - optimizing these parameters unleashes hidden power. Stock tunes run conservative timing (2-4° retarded) and rich fuel mixtures (12.5:1 AFR) for emissions and warranty protection, leaving 20-50 horsepower on table. Performance tunes advance timing to optimal levels (32-38° total), lean out cruising mixtures to 14.7:1, and increase boost pressure by 2-5 PSI for 15-25% power increase (250 HP to 300-320 HP) on stock turbocharged engines. Proper tuning prevents detonation while maximizing cylinder pressure for peak power output. Transmission tuning adjusts shift points and firmness for quicker acceleration.",
    sportsCarVariations: "Professional dyno tuning from COBB, EcuTek, or HPTuners optimizes every parameter across entire operating range - idle through redline, part-throttle through WOT. Custom calibrations account for specific modifications (intake, exhaust, turbo, injectors) and fuel quality (91-93 octane pump gas vs. E85 vs. race fuel). E85 tuning allows 3-5° more timing advance for 30-60 HP gains due to ethanol's 105-octane rating and cooling properties. Flex-fuel tuning automatically adjusts for varying ethanol content. Launch control and flat-foot shifting eliminate power loss during shifts for 0.2-0.4 second quicker 0-60 times. Wideband O2 sensor monitoring ensures safe air-fuel ratios (11.8:1-12.5:1 WOT for forced induction). Dataloggers record knock events, boost levels, and temperatures for continuous refinement. Track-specific maps optimize for different fuel, weather, and altitude conditions."
  },

  // ========== SUSPENSION SYSTEM (8 parts) ==========
  "shock absorbers": {
    name: "Shock Absorbers (Dampers)",
    category: "Suspension System",
    function: "Control spring oscillation and dampening to provide smooth ride, maintain tire contact with road.",
    location: "Inside or alongside coil springs at each wheel.",
    howItWorks: "Hydraulic or gas-charged piston moves through oil-filled cylinder. Valving controls fluid flow, resisting compression and extension. Converts kinetic energy to heat, preventing excessive bouncing.",
    symptomsOfFailure: [
      "Excessive bouncing after bumps",
      "Nose dive when braking",
      "Body roll in turns",
      "Tire cupping or uneven wear",
      "Fluid leaking from shock",
      "Harsh or bouncy ride"
    ],
    maintenanceInterval: "Replace every 50,000-100,000 miles depending on driving conditions.",
    averageCost: "$200-$800 per pair (Parts: $100-$500, Labor: $100-$300)",
    difficultyLevel: "Intermediate",
    relatedParts: ["Coil Springs", "Struts", "Sway Bar", "Control Arms"],
    safetyWarnings: "Worn shocks reduce vehicle control and increase stopping distance. Always replace in pairs (both front or both rear).",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Shock absorber damping force and valving determine suspension control, tire contact, and body motion during dynamic driving. Insufficient damping allows excessive suspension oscillation, reducing tire contact patch by 20-30% after impacts and costing grip. Proper damping controls spring movement within 1-2 cycles after impacts, maintaining tire contact for maximum grip and preventing weight transfer delays that slow corner transitions. Compression damping controls dive/squat during braking/acceleration, while rebound damping prevents excessive body rise. Adjustable damping allows tuning for different conditions - softer for bumpy surfaces, stiffer for smooth tracks.",
    sportsCarVariations: "Performance shock absorbers from Bilstein, Öhlins, or KW use advanced valving with multiple piston bands and shim stacks for precise damping control across full stroke. Gas-charged monotube shocks dissipate heat better than twin-tube designs, preventing fade during sustained track use. Adjustable shocks feature 10-30 compression and rebound settings for fine-tuning to driver preference, track conditions, and spring rates. Bilstein PSS10 coilovers offer independent compression/rebound adjustment with inverted monotube design for 25mm suspension travel. Öhlins TTX dampers use through-rod technology separating compression and rebound circuits for ultimate control. Remote-reservoir shocks move oil volume away from damper body for additional cooling during racing. Proper shock selection requires matching valving to spring rates - mismatched components create harsh ride or insufficient control."
  },

  "struts": {
    name: "Struts (MacPherson Strut Assembly)",
    category: "Suspension System",
    function: "Combines shock absorber, coil spring, and structural support in one unit, providing suspension and steering pivot.",
    location: "Front suspension on most FWD vehicles, some RWD vehicles.",
    howItWorks: "Shock absorber cartridge inside structural housing with coil spring wrapped around it. Upper strut mount attaches to body, lower mounts to steering knuckle. Provides damping while supporting vehicle weight.",
    symptomsOfFailure: [
      "Clunking noise over bumps",
      "Excessive bouncing",
      "Uneven tire wear",
      "Steering wander",
      "Visible fluid leak",
      "Poor ride quality"
    ],
    maintenanceInterval: "Replace every 50,000-100,000 miles. Inspect mounts and boots regularly.",
    averageCost: "$400-$900 per pair (Parts: $250-$600, Labor: $150-$300). Includes alignment.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Strut Mounts", "Coil Springs", "Sway Bar Links", "Wheel Alignment"],
    safetyWarnings: "Compressing strut springs is dangerous - requires special tools. Failed strut affects steering and stability.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel"],
    performanceImpact: "Strut assembly quality determines ride comfort, handling precision, and suspension geometry maintenance. MacPherson struts serve triple duty as shock absorber, spring perch, and steering axis - worn struts allow excessive camber/caster changes during suspension travel, reducing grip by 10-15%. Upper strut mount condition affects steering response and NVH transmission into cabin. Strut stiffness and damping control body roll and weight transfer speed during direction changes. Performance struts maintain precise wheel positioning through corners while controlling body motions that upset chassis balance.",
    sportsCarVariations: "Performance strut assemblies like KW Variant 3 or Bilstein B16 PSS10 coilovers replace standard struts with fully adjustable monotube dampers and progressive-rate springs for lowered ride height (25-50mm) and improved handling. Adjustable camber plates allow 2-4° camber adjustment for track alignment optimization. Shorter, stiffer springs (50-100% higher rate) reduce body roll and lower center of gravity while maintaining 30-50mm suspension travel for track use. Inverted (upside-down) struts move heavy damper body to top for reduced unsprung weight and improved suspension response. Spherical bearing top mounts eliminate rubber deflection for precise steering feel but transmit more NVH. Some systems offer electronic damping adjustment (adaptive suspension) varying settings in milliseconds based on driving inputs and road conditions."
  },

  "coil springs": {
    name: "Coil Springs",
    category: "Suspension System",
    function: "Support vehicle weight and absorb road impacts by compressing and extending.",
    location: "Around struts (front) or separate from shocks (rear).",
    howItWorks: "Tempered steel wound in helix shape. Compresses under load, extends when unloaded. Spring rate determines stiffness. Works with shocks/struts to control suspension movement.",
    symptomsOfFailure: [
      "Sagging vehicle height",
      "Bottoming out over bumps",
      "Uneven vehicle stance",
      "Cracked or broken spring",
      "Harsh ride quality",
      "Alignment issues"
    ],
    maintenanceInterval: "Should last vehicle lifetime. Replace if broken, sagging, or rusted. Performance springs optional upgrade.",
    averageCost: "$200-$600 per pair (Parts: $100-$400, Labor: $100-$200)",
    difficultyLevel: "Advanced",
    relatedParts: ["Shock Absorbers", "Struts", "Spring Compressor Tool"],
    safetyWarnings: "Compressed spring stores enormous energy - can cause serious injury. Always use proper spring compressor tool.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Spring rate (stiffness) and natural frequency determine body control, tire contact, and ride quality. Soft springs (100-200 lb/in) provide comfortable ride but allow excessive body roll (6-8°) and slow weight transfer, reducing cornering speed by 10-15%. Stiffer springs (300-500+ lb/in) minimize body roll to 2-4° and speed weight transfer for quicker direction changes but sacrifice ride comfort over bumps. Spring rate must match vehicle weight and intended use - too soft allows bottoming, too stiff causes tire skip over bumps losing grip. Progressive-rate springs offer comfort when unloaded, stiffness when compressed during hard driving.",
    sportsCarVariations: "Performance coil springs from Eibach, H&R, or Swift use higher spring rates (50-100% stiffer than stock) and shorter free length for lowered ride height (0.75\"-2\") and reduced body roll. Linear-rate springs maintain constant stiffness throughout travel for predictable handling - race cars use 500-1,000+ lb/in rates for minimal body motion. Progressive-rate springs start soft for comfort, becoming stiffer as they compress for dual-duty street/track use. Hyperco springs use proprietary alloy for 25% lighter weight with same rates, reducing unsprung mass. Spring rates must be matched to dampers and sway bars for balanced handling - front/rear rate distribution affects understeer/oversteer balance. Proper corner weighting and ride height tuning optimize tire contact and chassis balance for specific tracks or driving styles."
  },

  "control arms": {
    name: "Control Arms (A-Arms / Wishbones)",
    category: "Suspension System",
    function: "Connect wheel hub to chassis, control wheel motion and maintain proper geometry during suspension travel.",
    location: "Between frame and steering knuckle/wheel hub. Upper and/or lower arms depending on suspension design.",
    howItWorks: "Pivoting arms with bushings at chassis end, ball joint at wheel end. Allow vertical wheel movement while maintaining alignment angles. Double-wishbone uses upper and lower arms for superior control.",
    symptomsOfFailure: [
      "Clunking noise from suspension",
      "Wandering or loose steering",
      "Uneven tire wear",
      "Vehicle pulls to one side",
      "Torn bushings visible",
      "Failed alignment"
    ],
    maintenanceInterval: "Bushings: 80,000-120,000 miles. Arms: 150,000+ miles unless damaged. Inspect annually.",
    averageCost: "$300-$700 per arm (Parts: $100-$400, Labor: $200-$300). Includes alignment.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Ball Joints", "Bushings", "Sway Bar", "Wheel Alignment"],
    safetyWarnings: "Failed control arm can cause loss of steering control. Worn bushings affect handling and alignment.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Control arm geometry and bushing compliance determine suspension kinematics and wheel position accuracy during driving. Worn bushings allow 5-10mm suspension deflection under braking/acceleration forces, causing alignment changes that reduce grip and increase tire wear. Proper control arm design maintains optimal camber, caster, and toe angles throughout suspension travel for maximum tire contact patch. Double-wishbone suspensions with upper and lower control arms provide superior geometry control versus MacPherson struts, enabling better camber curves and roll center positioning for competition use. Control arm length and mounting points determine anti-dive, anti-squat, and roll center characteristics.",
    sportsCarVariations: "Performance control arms from SPL Parts, Megan Racing, or SuperPro use spherical rod ends instead of rubber bushings for zero deflection and precise wheel positioning - critical for competition alignment settings but harsh on street. Tubular chromoly steel or billet aluminum arms save 2-5 lbs per corner versus cast iron stock parts, reducing unsprung weight for improved suspension response. Adjustable-length control arms allow fine-tuning of camber, caster, and roll center height for specific track requirements. Some systems use Delrin or polyurethane bushings as compromise between rubber compliance and spherical precision. Heavy-duty control arms withstand 600+ HP launches and aggressive driving without flexing. Proper alignment with aftermarket arms requires corner-balancing and precise measurements to optimize chassis geometry for grip and handling balance."
  },

  "sway bar": {
    name: "Sway Bar (Anti-Roll Bar / Stabilizer Bar)",
    category: "Suspension System",
    function: "Reduces body roll during cornering by linking left and right suspension, transferring force between wheels.",
    location: "Runs across vehicle width, connected to frame via bushings and to suspension via end links.",
    howItWorks: "Torsion bar twists when one wheel moves differently than opposite wheel. During cornering, compressed outer spring and extended inner spring cause bar to twist, resisting body roll. Increases roll stiffness without affecting ride over bumps.",
    symptomsOfFailure: [
      "Excessive body roll in corners",
      "Clunking noise over bumps",
      "Knocking from suspension",
      "Loose or worn end links",
      "Cracked bushings",
      "Uneven handling"
    ],
    maintenanceInterval: "Bar: lifetime. End links: 50,000-100,000 miles. Bushings: 80,000-120,000 miles.",
    averageCost: "$150-$400 (Parts: $50-$200, Labor: $100-$200 for links/bushings)",
    difficultyLevel: "Beginner",
    relatedParts: ["Sway Bar Links", "Sway Bar Bushings", "Control Arms", "Struts"],
    safetyWarnings: "Broken sway bar link causes clunking but doesn't immediately affect control. Disconnected sway bar increases rollover risk.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Sway bar diameter and stiffness determine body roll resistance and lateral weight transfer distribution. Larger sway bars (25-35mm vs. 20-24mm stock) reduce body roll by 30-50%, allowing higher cornering speeds before tire grip limits are reached. Front sway bar stiffness affects understeer/oversteer balance - stiffer front bar increases understeer by transferring more weight to outside front tire during cornering. Rear sway bar stiffness induces oversteer by limiting inside rear tire unloading. Proper front/rear sway bar balance creates neutral, predictable handling with maximum grip utilization from all four tires.",
    sportsCarVariations: "Performance sway bars from Hotchkis, Whiteline, or H&R feature increased diameter (28-32mm+) and hollow construction for optimized stiffness-to-weight ratio. Adjustable sway bars provide 2-4 mounting positions altering effective stiffness by 20-40% for fine-tuning understeer/oversteer balance without removing bars. Three-way adjustable systems offer separate settings for street comfort, spirited driving, and track use. Some cars run no front sway bar for improved turn-in response, relying on springs and dampers for roll control. Sway bar effectiveness increases with stiffer springs and lower ride height. Solid versus hollow bars trade weight for ultimate stiffness - race cars prioritize stiffness. Polyurethane bushings eliminate deflection found in rubber bushings for immediate sway bar engagement and response. Track-focused setups may disconnect sway bars for autocross to maximize tire contact during weight transfer."
  },

  "ball joints": {
    name: "Ball Joints",
    category: "Suspension System",
    function: "Pivot points connecting control arms to steering knuckles, allowing suspension movement while enabling steering.",
    location: "At outer end of control arms where they meet steering knuckle/wheel hub.",
    howItWorks: "Ball-and-socket joint sealed with rubber boot. Allows rotation in multiple axes for suspension travel and steering input. Grease-filled socket reduces friction. Load-bearing or follower types depending on suspension design.",
    symptomsOfFailure: [
      "Clunking noise from front end",
      "Steering wander",
      "Uneven tire wear",
      "Loose or vibrating steering",
      "Torn rubber boot",
      "Vehicle pulls to one side"
    ],
    maintenanceInterval: "70,000-150,000 miles. Greaseable types: lubricate annually. Non-serviceable: replace when worn.",
    averageCost: "$200-$500 per joint (Parts: $50-$200, Labor: $150-$300). Includes alignment.",
    difficultyLevel: "Advanced",
    relatedParts: ["Control Arms", "Steering Knuckle", "Tie Rods", "Wheel Alignment"],
    safetyWarnings: "CRITICAL: Failed ball joint can cause wheel to separate from vehicle. Inspect regularly. Replace if excessive play.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Ball joint precision and strength determine suspension geometry accuracy and durability under dynamic loads. Worn ball joints allow 2-5mm play, causing camber and toe changes during cornering that reduce grip by 8-12% and create unpredictable handling. Quality ball joints maintain tight tolerances under cornering loads exceeding 2,000 lbs per joint, preserving alignment angles for consistent tire contact. Stiff ball joint boots prevent contamination while allowing full range of motion through suspension travel. Load-bearing ball joints support vehicle weight while enabling steering - excessive wear creates dangerous separation risk.",
    sportsCarVariations: "Performance ball joints from Moog Problem Solver, SuperPro, or SPL Parts use hardened steel housings and precision-ground balls for zero-play operation under extreme loads. Some applications use sealed-for-life designs with synthetic grease eliminating maintenance. Racing ball joints feature Chromoly steel construction handling 3,000+ lb loads and spherical bearings for precise motion without deflection. Adjustable ball joints allow camber and caster tuning for competition alignment optimization. Greaseable types with zerk fittings permit regular lubrication extending life in harsh conditions. Proper installation torque and safety retention (cotter pins, castle nuts) critical for preventing catastrophic failure. Track-focused setups inspect ball joints every 10-15 track days or 5,000 street miles due to increased loads from sticky tires and aggressive driving."
  },

  "bushings": {
    name: "Suspension Bushings",
    category: "Suspension System",
    function: "Rubber or polyurethane isolators that cushion metal-to-metal contact in suspension components, absorb vibration.",
    location: "Control arms, sway bars, subframe mounts, differential mounts.",
    howItWorks: "Flexible material bonded between metal sleeves. Allows limited movement while isolating vibration. Rubber: softer, quieter. Polyurethane: firmer, more precise, longer-lasting.",
    symptomsOfFailure: [
      "Clunking from suspension",
      "Wandering steering",
      "Uneven tire wear",
      "Excessive vibration",
      "Cracked or torn bushings visible",
      "Alignment won't hold"
    ],
    maintenanceInterval: "Replace every 80,000-120,000 miles or when cracked/torn. Performance polyurethane upgrades last longer.",
    averageCost: "$200-$600 for full set (Parts: $100-$300, Labor: $100-$300)",
    difficultyLevel: "Intermediate",
    relatedParts: ["Control Arms", "Sway Bar", "Subframe", "Differential"],
    safetyWarnings: "Worn bushings allow excessive suspension movement, affecting alignment and control. Replace when deteriorated.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Bushing material and stiffness determine suspension compliance and steering precision. Soft rubber bushings provide comfortable ride by absorbing vibration but allow 3-8mm deflection under cornering/braking forces, delaying suspension response and creating alignment changes that cost grip. Deflection causes camber and toe variations during weight transfer, reducing tire contact patch effectiveness by 10-15%. Stiffer bushings transmit loads directly to suspension components for immediate response and precise wheel positioning, improving steering feel and corner turn-in. Bushing compliance affects anti-dive, anti-squat, and roll center behavior during dynamic maneuvers.",
    sportsCarVariations: "Performance polyurethane bushings from Energy Suspension, Powerflex, or SuperPro offer 3-5x stiffness versus rubber with minimal deflection (1-2mm) for race-like precision while maintaining street drivability. Polyurethane lasts 2-3x longer than rubber, resisting heat, oil, and UV degradation. Spherical bearings (Heim joints) eliminate all deflection for ultimate precision in race applications but require regular inspection and replacement due to wear. Solid aluminum or Delrin bushings completely eliminate movement but transmit excessive NVH into chassis - used only in dedicated race cars. Adjustable bushing shells allow fine-tuning of suspension geometry. Different durometer ratings (70A-95A) allow tuning compliance versus precision - softer for street comfort, harder for track performance. Proper lubrication with special grease prevents squeaking common with polyurethane installations."
  },

  "wheel bearings": {
    name: "Wheel Bearings (Hub Bearings)",
    category: "Suspension System",
    function: "Allow wheels to rotate smoothly with minimal friction while supporting vehicle weight.",
    location: "Inside wheel hub assembly at each wheel.",
    howItWorks: "Precision ball or roller bearings in races, sealed with grease. Supports radial and axial loads. Pressed into hub, spins with wheel. Modern sealed units non-serviceable.",
    symptomsOfFailure: [
      "Humming or grinding noise (increases with speed)",
      "Wheel wobble or play",
      "ABS warning light",
      "Uneven tire wear",
      "Loose or vibrating steering",
      "Wheel feels hot after driving"
    ],
    maintenanceInterval: "75,000-150,000+ miles. Sealed units: replace when failed. Serviceable types: inspect/repack every 30,000 miles.",
    averageCost: "$200-$500 per wheel (Parts: $75-$250, Labor: $125-$250)",
    difficultyLevel: "Intermediate",
    relatedParts: ["Hub Assembly", "ABS Sensor", "CV Axle", "Brake Rotor"],
    safetyWarnings: "CRITICAL: Failed bearing can cause wheel to lock up or detach. Replace immediately if noisy or loose.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Wheel bearing precision and preload determine rotational friction, wheel positioning accuracy, and unsprung weight. Worn bearings create play allowing wheel position variations (1-3mm) that cause camber fluctuations reducing grip and creating handling unpredictability. Excessive bearing play increases brake rotor runout causing pedal pulsation and reduced braking effectiveness. Proper bearing preload maintains zero play while minimizing friction - too loose causes wheel wobble, too tight generates heat and premature wear. Quality bearings with tight tolerances ensure consistent wheel positioning for optimal tire contact patch and alignment accuracy.",
    sportsCarVariations: "Performance wheel bearings from Timken, SKF, or NSK use premium steel alloys and precision grinding for minimal friction and maximum load capacity. Ceramic hybrid bearings with silicon nitride balls reduce friction by 20-30% versus steel, lowering rotational resistance for fractional horsepower and fuel economy gains while running cooler and lasting longer. Lightweight hub assemblies save 1-3 lbs per corner reducing unsprung weight for improved suspension response. Some racing applications use angular contact bearings with adjustable preload for zero play under extreme cornering loads (2-3g). Sealed bearings prevent contamination extending life in harsh track conditions with brake dust and debris. High-performance installations may upgrade to larger diameter bearings distributing loads over greater area for improved durability during aggressive driving with sticky tires generating higher cornering forces."
  },

  // ========== STEERING SYSTEM (6 parts) ==========
  "steering rack": {
    name: "Steering Rack & Pinion",
    category: "Steering System",
    function: "Converts rotary steering wheel motion into lateral movement to turn wheels left or right.",
    location: "Mounted across vehicle width below engine, connected to front wheels via tie rods.",
    howItWorks: "Pinion gear on steering shaft meshes with rack (toothed bar). Turning wheel rotates pinion, moving rack side-to-side. Tie rods transfer motion to steering knuckles. Power steering adds hydraulic or electric assist.",
    symptomsOfFailure: [
      "Steering wheel hard to turn",
      "Leaking power steering fluid",
      "Grinding noise when turning",
      "Loose or wandering steering",
      "Uneven tire wear",
      "Steering not centered"
    ],
    maintenanceInterval: "Should last 100,000-200,000+ miles. Check boots for tears, fluid for leaks.",
    averageCost: "$800-$1,800 (Parts: $400-$1,200, Labor: $400-$600). Includes alignment.",
    difficultyLevel: "Advanced",
    relatedParts: ["Tie Rods", "Power Steering Pump", "Steering Column", "Wheel Alignment"],
    safetyWarnings: "Rack failure causes loss of steering control. Leaking fluid eliminates power assist. Address leaks immediately.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel"],
    performanceImpact: "Steering rack ratio directly affects steering responsiveness and effort - lower ratios (2.5:1 to 3.0:1) provide quicker response requiring less wheel rotation but demand more effort, while higher ratios (16:1 to 20:1) offer easier turning with less feedback. Rack precision and internal clearances determine steering feel and on-center accuracy, with worn racks creating slop that delays input response by 1-3 degrees. Variable-ratio racks combine quick response near center with reduced effort at full lock, optimizing both precision and maneuverability.",
    sportsCarVariations: "Performance racks from Quaife or OEM sport packages feature quick-ratio designs (2.5:1 to 3.5:1 vs. 4.0:1+ standard) delivering 2.0-2.5 turns lock-to-lock instead of 3.5-4.0 turns for sharper response. Manual rack conversions eliminate power assist entirely, saving 15-25 lbs and providing pure mechanical feedback preferred by purists (Lotus, Porsche GT3 RS manual option). Reinforced racks with thicker housing withstand higher cornering loads from sticky tires without flexing. Some racing applications use solid bushings instead of rubber mounts for zero compliance and maximum precision. Electric power steering (EPS) racks allow adjustable assist mapping - comfort mode for daily driving, sport mode with 50% less assist for track work."
  },

  "tie rods": {
    name: "Tie Rods (Inner & Outer)",
    category: "Steering System",
    function: "Transfer steering motion from rack to steering knuckles, turning the wheels. Adjustable for alignment.",
    location: "Connect steering rack ends to steering knuckles at each front wheel.",
    howItWorks: "Ball-and-socket joints allow angular movement. Inner tie rod threads onto rack end, outer tie rod threads onto inner with jam nut for adjustment. Turning adjusts toe angle during alignment.",
    symptomsOfFailure: [
      "Loose or wandering steering",
      "Steering wheel vibration",
      "Uneven or rapid tire wear",
      "Clunking noise when turning",
      "Vehicle pulls to one side",
      "Steering not responsive"
    ],
    maintenanceInterval: "Outer: 70,000-120,000 miles. Inner: 100,000-150,000 miles. Inspect boots annually.",
    averageCost: "$150-$400 per side (Parts: $50-$150, Labor: $100-$250). Includes alignment.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Steering Rack", "Steering Knuckle", "Wheel Alignment", "Ball Joints"],
    safetyWarnings: "Failed tie rod can cause loss of steering control. Replace immediately if excessive play. Always align after replacement.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Tie rod condition critically affects steering precision and alignment stability under load. Worn tie rod ends with 1-2mm of play create steering vagueness and allow toe angle to shift during hard acceleration or braking, reducing tire contact patch consistency and causing directional instability. Fresh tie rods maintain exact toe settings even under 2g+ cornering forces, ensuring predictable turn-in response and optimal tire wear patterns.",
    sportsCarVariations: "Heavy-duty tie rods from Moog, SPL Parts, or OEM sport divisions use larger diameter ball studs (14mm vs. 12mm) and reinforced housings to eliminate flex under extreme cornering loads. Adjustable tie rod ends allow precise toe tuning in 0.01-degree increments for corner-balancing and alignment fine-tuning. Heim joint (rod end bearing) tie rods used in racing provide zero play and infinite adjustability but require regular maintenance and create NVH. Some performance applications use chromoly steel construction rated for 300% higher loads than stock components. Rubber boots on performance tie rods use high-temp silicone to withstand brake heat during track use."
  },

  "power steering pump": {
    name: "Power Steering Pump (Hydraulic)",
    category: "Steering System",
    function: "Generates hydraulic pressure to assist steering effort, making turning easier.",
    location: "Engine-driven, mounted to engine block or accessory bracket.",
    howItWorks: "Belt-driven vane or gear pump pressurizes power steering fluid. Sends fluid to steering rack/box. Steering input controls valve directing fluid to assist left or right turns. Returns fluid to reservoir.",
    symptomsOfFailure: [
      "Whining noise when turning",
      "Hard steering especially at low speed",
      "Fluid leaks under vehicle",
      "Groaning or squealing from pump",
      "Jerky or erratic steering assist",
      "Low fluid level in reservoir"
    ],
    maintenanceInterval: "Check fluid level/condition annually. Pump: 100,000-150,000+ miles. Flush fluid every 50,000-75,000 miles.",
    averageCost: "$300-$600 (Parts: $150-$350, Labor: $150-$250)",
    difficultyLevel: "Intermediate",
    relatedParts: ["Power Steering Fluid", "Steering Rack", "Pressure Hoses", "Reservoir"],
    safetyWarnings: "Low fluid causes pump damage and steering difficulty. Address leaks promptly. Use correct fluid type.",
    vehicleType: ["Gas", "Diesel"],
    performanceImpact: "Hydraulic power steering pump output pressure (1,200-1,500 PSI) directly affects assist level and steering feel - higher pressure provides more assistance but can mask road feedback. Pump flow rate affects steering response speed, with insufficient flow causing sluggish assist at high RPM or during rapid steering inputs. Belt-driven pumps parasitically consume 3-8 horsepower continuously, representing a constant power drain even when assist isn't needed.",
    sportsCarVariations: "Performance power steering pumps from PSC Motorsports or KRC Power Steering use high-flow designs delivering 3-4 GPM (vs. 2-2.5 GPM stock) for responsive assist even at idle or during rapid lock-to-lock transitions. Pressure-adjustable pumps allow tuning assist levels from 800 PSI (heavy feel, maximum feedback) to 1,800 PSI (light effort, less feedback). Remote-mounted pumps with dual fans prevent fluid overheating during extended track sessions where steering inputs generate excessive heat. Some race applications use electric-over-hydraulic systems combining hydraulic feel with on-demand operation to eliminate parasitic losses. High-performance pumps often use synthetic ATF-compatible fluids rated to 300°F+ operating temperatures."
  },

  "power steering fluid": {
    name: "Power Steering Fluid",
    category: "Steering System",
    function: "Hydraulic fluid transmitting pressure from pump to steering rack/box while lubricating components.",
    location: "Reservoir under hood, circulates through pump, hoses, and steering rack/box.",
    howItWorks: "Mineral oil or synthetic ATF-based fluid. Pump pressurizes fluid, control valve directs it to assist steering. Lubricate seals, prevents corrosion. Returns to reservoir to cool and degas.",
    symptomsOfFailure: [
      "Low fluid level (leak)",
      "Dark or burnt fluid (overheated)",
      "Whining pump noise",
      "Hard steering",
      "Foamy or aerated fluid",
      "Steering feels notchy or jerky"
    ],
    maintenanceInterval: "Check level monthly. Flush and replace every 50,000-75,000 miles or per manufacturer schedule.",
    averageCost: "$100-$200 (Parts: $15-$40, Labor: $85-$160 for flush)",
    difficultyLevel: "Beginner",
    relatedParts: ["Power Steering Pump", "Steering Rack", "Pressure Hoses", "Reservoir"],
    safetyWarnings: "Low or contaminated fluid damages pump and rack. Use only specified fluid type. Don't mix different fluids.",
    vehicleType: ["Gas", "Diesel"],
    performanceImpact: "Fluid viscosity affects steering response and feel across temperature ranges - thinner fluids provide quicker assist response but offer less damping, while thicker fluids create more hydraulic resistance and slower steering. Fluid condition directly impacts pump efficiency and component protection, with degraded fluid losing 15-25% of its lubricity causing accelerated wear. Fresh fluid maintains consistent viscosity from -40°F to 300°F+, ensuring predictable steering feel in all conditions.",
    sportsCarVariations: "High-performance synthetic power steering fluids from Royal Purple Max-EZ, Redline Power Steering Fluid, or Pentosin CHF 11S offer superior thermal stability maintaining viscosity at 300-350°F track temperatures vs. 250°F for conventional fluids. These synthetics provide better cold-weather performance (lower pour point) for instant assist even at -40°F. Racing fluids include friction modifiers reducing internal pump friction by 10-15% for more consistent feel and slightly reduced parasitic losses. Some high-performance applications use automatic transmission fluid (Dexron VI, Mercon LV) as specified by manufacturers, offering excellent thermal properties and seal compatibility. Competition setups may use larger remote-mounted reservoirs with increased capacity (2-3 quarts vs. 1 quart stock) and integrated cooling for heat dissipation during endurance racing."
  },

  "electric power steering": {
    name: "Electric Power Steering (EPS) Motor",
    category: "Steering System",
    function: "Electric motor provides steering assist, eliminating hydraulic pump for improved efficiency.",
    location: "Column-mounted, pinion-mounted, or rack-mounted depending on design.",
    howItWorks: "Torque sensor detects steering input. ECU calculates required assist based on speed, angle, rate. Electric motor applies force to column, pinion, or rack. More assist at low speed, less at high speed.",
    symptomsOfFailure: [
      "EPS warning light",
      "Heavy or stiff steering",
      "Jerky or notchy steering feel",
      "Steering assist cuts out",
      "Whining or buzzing from motor",
      "Reduced assist at startup (cold)"
    ],
    maintenanceInterval: "Should last vehicle lifetime. No regular maintenance. Software updates may improve performance.",
    averageCost: "$800-$2,000 (Parts: $500-$1,500, Labor: $300-$500). Often includes rack assembly.",
    difficultyLevel: "Advanced",
    relatedParts: ["Steering Rack", "Torque Sensor", "Steering Column", "Vehicle Computer"],
    safetyWarnings: "EPS failure leaves manual steering (very heavy at low speeds). Safe to drive to service center. Recalibration required after replacement.",
    vehicleType: ["Gas", "Hybrid", "EV"],
    performanceImpact: "Electric power steering eliminates 3-8 horsepower parasitic loss from hydraulic pumps, improving fuel economy 2-3% and freeing power for acceleration. Advanced EPS systems adjust assist algorithms in real-time based on vehicle speed, lateral acceleration, and driving mode - sport modes reduce assist by 30-50% for better road feedback while comfort modes increase assist for effortless parking. Programmable assist curves allow fine-tuning steering weight and response characteristics without mechanical changes.",
    sportsCarVariations: "Performance-oriented EPS systems from manufacturers like Porsche, BMW M, and Ferrari feature multi-mode programming with adjustable assist levels from comfort (light effort) to sport+ (minimal assist, maximum feedback). Rack-mounted EPS motors provide superior feel versus column-mounted designs by acting directly at the rack for more direct feedback path. Some systems like Porsche's optional rear-axle steering work in conjunction with EPS for enhanced agility at low speeds and stability at high speeds. Aftermarket EPS tuning modules from companies like Boostane allow custom assist mapping, including speed-sensitive curves that can be tailored to individual driver preference. Racing applications may use very aggressive assist curves providing heavy steering at speed (120+ lb effort at center) for maximum road feel and precision."
  },

  "steering column": {
    name: "Steering Column",
    category: "Steering System",
    function: "Connects steering wheel to steering rack/box, houses airbag wiring, turn signal, and other controls.",
    location: "Runs from steering wheel through firewall to steering rack/box.",
    howItWorks: "Collapsible shaft with universal joints transfers steering input. Tilt and telescoping mechanisms adjust wheel position. Airbag clock spring maintains electrical connection while turning. Ignition lock typically integrated.",
    symptomsOfFailure: [
      "Steering wheel doesn't return to center",
      "Clicking or popping when turning wheel",
      "Airbag warning light",
      "Turn signals don't cancel",
      "Excessive play in wheel",
      "Binding when adjusting tilt/telescope"
    ],
    maintenanceInterval: "Should last vehicle lifetime. Lubricate if specified. Replace clock spring if airbag light on.",
    averageCost: "$400-$1,200 (Parts: $200-$800, Labor: $200-$400). Clock spring: $150-$400.",
    difficultyLevel: "Advanced",
    relatedParts: ["Steering Wheel", "Airbag Clock Spring", "Ignition Lock", "Steering Rack"],
    safetyWarnings: "Disconnect battery before removing steering wheel (airbag). Collapsible column designed to absorb crash impact - don't bend or repair.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Steering column stiffness and U-joint quality directly affect steering precision and feedback transmission from road to driver's hands. Worn U-joints or loose splines create 1-3 degrees of rotational play, delaying steering response and creating vague feel during initial turn-in. Rigid, well-maintained columns with minimal deflection ensure immediate input response and transmit detailed road texture through the steering wheel, critical for precise car control at the limit.",
    sportsCarVariations: "Performance steering columns feature reinforced shafts with larger diameter tubing (1.5\" vs. 1.0\" stock) to minimize torsional flex under high steering loads. Quick-release column mounts allow easy steering wheel removal for race car driver changes or storage. Solid shaft columns eliminate collapsible sections for maximum rigidity and feedback though they sacrifice crash safety (racing only). Some high-end applications use constant-velocity (CV) joints instead of traditional U-joints for smoother rotation without binding. Adjustable columns with spherical bearings replace rubber bushings for zero play. Racing columns may integrate data acquisition wiring for steering angle sensors used in vehicle dynamics analysis and telemetry systems."
  },

  // ========== HVAC SYSTEM (8 parts) ==========
  "ac compressor": {
    name: "A/C Compressor",
    category: "HVAC System",
    function: "Compresses refrigerant gas, increasing pressure and temperature for heat transfer in air conditioning system.",
    location: "Engine-driven (belt), mounted to engine block or bracket. EVs use electric compressor.",
    howItWorks: "Clutch engages compressor when A/C requested. Piston or scroll mechanism compresses low-pressure refrigerant gas into high-pressure hot gas. Sends to condenser for cooling. PAG oil lubricates internal components.",
    symptomsOfFailure: [
      "No cold air from vents",
      "Loud noise when A/C on",
      "Clutch not engaging",
      "Compressor seized",
      "Refrigerant leak",
      "Belt squealing"
    ],
    maintenanceInterval: "Should last 100,000-150,000 miles. Check refrigerant level annually. Replace if seized or leaking.",
    averageCost: "$600-$1,200 (Parts: $300-$800, Labor: $300-$400). Includes evacuation and recharge.",
    difficultyLevel: "Advanced",
    relatedParts: ["A/C Condenser", "Refrigerant", "Compressor Clutch", "Expansion Valve"],
    safetyWarnings: "R-134a or R-1234yf refrigerant must be recovered by certified technician. Compressor failure can contaminate entire A/C system.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel"],
    performanceImpact: "Belt-driven A/C compressors parasitically consume 5-15 horsepower when engaged, reducing available power and increasing fuel consumption by 0.5-2 MPG. Compressor efficiency affects cooling capacity and system pressure - worn compressors struggle to maintain proper 250-300 PSI high-side pressure, resulting in weak cooling even with adequate refrigerant. Electric compressors in EVs and hybrids eliminate belt drag but draw significant battery power (2-5 kW), temporarily reducing acceleration performance and electric range by 10-30% depending on ambient temperature.",
    sportsCarVariations: "Lightweight A/C delete kits remove compressor, condenser, and associated components saving 25-40 lbs for dedicated track cars where cabin comfort isn't required. High-performance electric compressors from Sanden or Denso use variable-displacement designs that modulate capacity based on cooling demand, reducing parasitic losses by 30-50% versus fixed-displacement units. Some racing applications use auxiliary electric compressors that run independently of engine RPM, maintaining consistent cooling during extended high-RPM operation. Performance vehicles may use dual evaporator systems with larger compressors (180cc vs. 120cc) to maintain cooling effectiveness even with heat-generating turbocharged or supercharged engines. Aftermarket underdrive pulleys reduce compressor speed by 20-30% recovering 2-3 HP though cooling capacity decreases at idle."
  },

  "ac condenser": {
    name: "A/C Condenser",
    category: "HVAC System",
    function: "Radiator-like heat exchanger that cools high-pressure refrigerant gas, condensing it into liquid.",
    location: "In front of radiator behind grille.",
    howItWorks: "Hot high-pressure gas from compressor flows through condenser tubes. Airflow from driving and condenser fan removes heat, condensing gas to liquid. Cooled liquid refrigerant flows to receiver-drier then evaporator.",
    symptomsOfFailure: [
      "Weak cooling performance",
      "A/C cycles on and off frequently",
      "Overheating engine (blocked airflow)",
      "Visible damage to fins",
      "Refrigerant leak",
      "High-pressure reading"
    ],
    maintenanceInterval: "Clean fins annually. Should last vehicle lifetime unless damaged by debris or corrosion.",
    averageCost: "$400-$900 (Parts: $200-$600, Labor: $200-$300). Includes evacuation and recharge.",
    difficultyLevel: "Intermediate",
    relatedParts: ["A/C Compressor", "Cooling Fan", "Refrigerant", "Radiator"],
    safetyWarnings: "Damaged condenser leaks refrigerant. Blocks radiator airflow causing overheating. Repair rock chips promptly.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel"],
    performanceImpact: "Condenser heat rejection capacity directly affects A/C system efficiency and cooling performance - undersized or debris-blocked condensers cause high refrigerant pressures (350+ PSI vs. 250-300 PSI normal) triggering compressor cycling and reduced cooling. Condenser positioning in front of radiator can impede engine cooling airflow by 15-25%, raising engine temperatures 5-15°F during spirited driving or track use. Damaged fins reduce heat dissipation efficiency by up to 40%, forcing the system to work harder and consuming more power.",
    sportsCarVariations: "High-efficiency condensers with microchannel or parallel-flow designs from Mishimoto, CSF, or Setrab provide 20-30% better heat rejection in the same size versus traditional tube-and-fin construction. Larger surface area condensers improve cooling capacity but require careful radiator placement to prevent overheating. Some performance applications relocate condensers to fender wells or undertray positions, freeing frontal area for improved radiator airflow and aerodynamics. Track-focused builds may use auxiliary electric fans with increased CFM (2,000-3,000 CFM vs. 1,500 CFM stock) to maintain cooling at low speeds. Protective screens or grilles shield condenser fins from rock damage during aggressive driving."
  },

  "evaporator core": {
    name: "Evaporator Core",
    category: "HVAC System",
    function: "Absorbs heat from cabin air, cooling and dehumidifying it before blowing into vehicle.",
    location: "Inside dashboard behind glove box, part of HVAC box.",
    howItWorks: "Cold liquid refrigerant from expansion valve enters evaporator. Blower forces cabin air over cold fins. Refrigerant absorbs heat, evaporating to gas. Moisture condenses on fins, draining outside. Cool dry air enters cabin.",
    symptomsOfFailure: [
      "No cold air from vents",
      "Musty odor from vents",
      "Water leaking in passenger footwell",
      "Windows fogging excessively",
      "Weak airflow",
      "Refrigerant leak (oil stains)"
    ],
    maintenanceInterval: "Should last vehicle lifetime. Clean drain tube if clogged. Replace cabin air filter regularly to protect evaporator.",
    averageCost: "$800-$1,500 (Parts: $200-$600, Labor: $600-$900). Requires dashboard removal.",
    difficultyLevel: "Advanced",
    relatedParts: ["Expansion Valve", "Blower Motor", "Cabin Air Filter", "Evaporator Drain Tube"],
    safetyWarnings: "Evaporator inside dash - expensive repair. Musty smell often from mold on evaporator. Leak causes sweet smell and oily residue.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel"],
    performanceImpact: "Evaporator cooling capacity determines maximum temperature drop achievable - typical units provide 35-45°F temperature reduction from ambient, while high-performance systems achieve 50-60°F drops. Restricted airflow through clogged evaporator cores reduces cooling efficiency by 30-50% and forces blower motor to work harder, drawing additional electrical power. Evaporator icing caused by excessive cooling or airflow restriction completely blocks airflow, eliminating cooling until ice melts. Properly functioning evaporators also dehumidify cabin air preventing windshield fogging that impairs visibility during spirited driving.",
    sportsCarVariations: "High-capacity evaporators with increased surface area provide superior cooling for vehicles with large glass areas or dark interiors that absorb significant solar heat. Dual-evaporator climate systems in luxury performance cars allow independent temperature control for driver and passenger zones. Antibacterial coatings on evaporator fins prevent mold and bacteria growth that causes musty odors in high-performance daily drivers. Some racing applications remove evaporators entirely as part of A/C delete for weight savings. Performance builds may upgrade blower motors to high-output units (providing 400-500 CFM vs. 300 CFM stock) ensuring maximum airflow across evaporator fins for consistent cooling even during extended track sessions."
  },

  "blower motor": {
    name: "Blower Motor",
    category: "HVAC System",
    function: "Circulates air through HVAC system into cabin at variable speeds.",
    location: "Inside HVAC box, typically passenger side under dashboard.",
    howItWorks: "Electric motor with squirrel cage fan. Resistor or electronic module controls speed. Draws air through cabin filter, blows over evaporator or heater core, outputs through vents.",
    symptomsOfFailure: [
      "No air from vents",
      "Only works on high speed",
      "Loud squealing or grinding",
      "Weak airflow",
      "Burning smell",
      "Intermittent operation"
    ],
    maintenanceInterval: "Should last 100,000-150,000 miles. Replace cabin filter regularly to prevent motor strain.",
    averageCost: "$200-$450 (Parts: $75-$250, Labor: $125-$200)",
    difficultyLevel: "Beginner",
    relatedParts: ["Blower Motor Resistor", "Cabin Air Filter", "HVAC Controls", "Fuse"],
    safetyWarnings: "Failed blower prevents defrosting windshield - safety hazard. Burning smell indicates bearing failure - replace immediately.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Blower motor airflow capacity (measured in CFM) directly affects cooling and heating effectiveness - insufficient airflow reduces heat transfer across evaporator and heater cores by up to 50%. Blower motors draw 10-25 amps (120-300 watts) at maximum speed, representing electrical load on alternator that marginally reduces available engine power. Failed or weak blower motors prevent windshield defrosting creating dangerous visibility issues during competitive driving or track days in varying weather.",
    sportsCarVariations: "High-output blower motors delivering 400-500 CFM (vs. 300 CFM stock) provide increased airflow for better cooling in performance cars with heat-generating forced-induction engines. Brushless DC blower motors offer improved reliability, quieter operation, and lower power consumption (20% reduction) versus conventional brushed motors. Performance HVAC systems may use dual blower motors for increased total airflow capacity. Track-focused builds sometimes remove blower motors entirely as part of comprehensive HVAC deletion for weight savings (15-25 lbs including fan assembly). Some enthusiasts upgrade to infinitely variable speed controllers replacing resistor-based systems, providing precise airflow control and eliminating heat-generating resistor packs."
  },

  "cabin air filter": {
    name: "Cabin Air Filter",
    category: "HVAC System",
    function: "Filters dust, pollen, and pollutants from outside air before entering cabin.",
    location: "Behind glove box, under hood, or under dashboard.",
    howItWorks: "Pleated paper or synthetic filter media traps particles as air passes through. Some include activated charcoal for odor removal. Airflow resistance increases as filter loads with debris.",
    symptomsOfFailure: [
      "Reduced airflow from vents",
      "Musty odor in cabin",
      "Whistling noise from HVAC",
      "Windows fogging quickly",
      "Poor heating or cooling",
      "Excessive dust in cabin"
    ],
    maintenanceInterval: "Replace every 12,000-15,000 miles or annually. More often in dusty or high-pollen areas.",
    averageCost: "$25-$75 (Parts: $10-$40, Labor: $15-$35). Often DIY.",
    difficultyLevel: "Beginner",
    relatedParts: ["Blower Motor", "Evaporator Core", "HVAC Box"],
    safetyWarnings: "Clogged filter strains blower motor, reduces visibility (fogging), and allows allergens into cabin.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Cabin filter restriction directly affects HVAC airflow - severely clogged filters reduce airflow by 40-60% causing weak cooling/heating and straining blower motors. Clean filters maintain optimal air velocity across evaporator and heater cores ensuring maximum heat transfer efficiency. Restricted airflow also contributes to window fogging by limiting dehumidification, creating visibility issues during aggressive driving in humid conditions.",
    sportsCarVariations: "High-performance cabin filters from K&N or aFe use washable, reusable media with lower flow restriction (improving airflow by 20-30% versus paper filters) while maintaining filtration efficiency. Activated carbon filters in premium applications eliminate odors from brake dust, exhaust, and track environments. Some track-focused builds remove cabin filters entirely to maximize airflow though this allows unfiltered dust and debris into cabin. Racing applications may delete entire HVAC systems including filter housings for weight reduction. Performance-oriented daily drivers benefit from frequent filter changes (every 6,000 miles) maintaining optimal airflow and preventing evaporator contamination that causes musty odors."
  },

  "blend door actuator": {
    name: "Blend Door Actuator",
    category: "HVAC System",
    function: "Electric motor that controls temperature blend door, mixing hot and cold air for desired cabin temperature.",
    location: "Attached to HVAC box behind dashboard.",
    howItWorks: "Stepper motor or servo motor rotates blend door. HVAC computer commands position based on temperature setting. Door blends airflow between heater core (hot) and evaporator (cold).",
    symptomsOfFailure: [
      "Clicking or tapping from dashboard",
      "Temperature stuck on hot or cold",
      "Temperature fluctuates randomly",
      "Different temps from different vents",
      "HVAC controls don't change temperature",
      "Battery drain (stuck motor)"
    ],
    maintenanceInterval: "Should last 100,000-150,000 miles. No regular maintenance.",
    averageCost: "$150-$400 (Parts: $50-$200, Labor: $100-$200). Some require dash removal.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Heater Core", "Evaporator Core", "HVAC Controls", "Mode Door Actuator"],
    safetyWarnings: "Stuck actuator can prevent defrosting. Clicking noise indicates gear failure - replace before complete failure.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel"],
    performanceImpact: "Failed blend door actuators prevent proper temperature control causing full-hot or full-cold conditions that distract drivers and reduce focus during performance driving. Malfunctioning actuators stuck in intermediate positions reduce heating and cooling effectiveness by limiting airflow across respective cores. Multiple failed actuators in dual-zone systems create temperature imbalances affecting driver comfort and concentration during extended driving sessions or track events.",
    sportsCarVariations: "High-quality replacement actuators from Dorman or OEM suppliers use metal gears instead of plastic (common failure point) extending service life 2-3x. Performance climate systems may feature upgraded actuators with faster response times (1-2 seconds vs. 3-5 seconds stock) for quicker temperature adjustments. Some track-focused builds simplify HVAC systems to single-zone manual control eliminating actuators entirely and reducing electrical complexity. Racing applications delete blend door systems as part of comprehensive HVAC removal. Dual-zone and tri-zone premium systems use multiple independent actuators allowing precise temperature control for driver and passenger comfort during long-distance performance driving events or rallies."
  },

  "refrigerant": {
    name: "A/C Refrigerant (R-134a / R-1234yf)",
    category: "HVAC System",
    function: "Heat transfer fluid in air conditioning system, absorbs heat from cabin and releases it outside.",
    location: "Circulates through compressor, condenser, expansion valve, and evaporator.",
    howItWorks: "Compressor pressurizes gas (hot). Condenser cools it to liquid. Expansion valve drops pressure (cold). Evaporator absorbs cabin heat, evaporating to gas. Cycle repeats. Low-pressure side (~30 psi), high-pressure side (~250 psi).",
    symptomsOfFailure: [
      "Weak or no cooling",
      "A/C cycles frequently",
      "Hissing sound (leak)",
      "Oily residue at fittings",
      "Low system pressure",
      "Compressor won't engage"
    ],
    maintenanceInterval: "Check annually. Recharge if low. System should be sealed - leaks indicate component failure.",
    averageCost: "$150-$300 for recharge (includes leak detection and oil). Leak repair: $200-$800+ depending on location.",
    difficultyLevel: "Advanced",
    relatedParts: ["A/C Compressor", "A/C Condenser", "Evaporator Core", "Expansion Valve"],
    safetyWarnings: "R-134a and R-1234yf must be recovered by EPA-certified technician. R-1234yf is mildly flammable. Low refrigerant damages compressor. Don't mix refrigerant types.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel"],
    performanceImpact: "Proper refrigerant charge is critical for A/C performance - undercharged systems (below 90% capacity) reduce cooling effectiveness by 30-50% and can starve compressor of oil lubrication causing premature failure. Overcharged systems create excessive high-side pressure (350+ PSI) triggering safety cutoffs and reducing cooling capacity. Refrigerant type affects thermodynamic efficiency with R-1234yf providing slightly lower cooling capacity (2-5% less) than R-134a while offering better environmental characteristics. System pressure directly correlates to ambient temperature and compressor load affecting parasitic power consumption.",
    sportsCarVariations: "Performance A/C systems may use R-134a in older vehicles for superior cooling capacity versus newer R-1234yf mandates. Proper refrigerant charge with correct PAG oil specification ensures maximum cooling during track use where cabin temperatures can exceed 120-140°F. Some racing applications use R-12 (now illegal) retrofit kits for maximum cooling capacity in vintage race cars. Track-focused street cars benefit from professional-grade refrigerant recovery and recharge ensuring optimal system performance. Competition vehicles often delete A/C systems entirely removing 1.5-2.5 lbs of refrigerant along with all associated components for total weight savings of 25-40 lbs."
  },

  // ========== INTAKE & AIR FILTRATION SYSTEM (6 parts) ==========
  "air filter": {
    name: "Engine Air Filter",
    category: "Intake & Air Filtration System",
    function: "Filters dirt, dust, and debris from incoming air before entering engine.",
    location: "Air filter box near front of engine compartment.",
    howItWorks: "Pleated paper, foam, or cotton filter media traps particles as air flows to throttle body and intake manifold. Clean air ensures proper combustion and protects engine internals from abrasive particles.",
    symptomsOfFailure: [
      "Reduced acceleration and power",
      "Check engine light (MAF codes)",
      "Poor fuel economy",
      "Black smoke from exhaust",
      "Engine running rough",
      "Visibly dirty or clogged filter"
    ],
    maintenanceInterval: "Replace every 12,000-15,000 miles or annually. More often in dusty conditions. Performance filters can be cleaned and reused.",
    averageCost: "$20-$60 (Parts: $10-$40, Labor: $10-$20). Usually DIY.",
    difficultyLevel: "Beginner",
    relatedParts: ["MAF Sensor", "Throttle Body", "Intake Tube", "Air Filter Box"],
    safetyWarnings: "Dirty filter reduces power and fuel economy. No filter allows dirt into engine, causing premature wear.",
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"],
    performanceImpact: "Airflow restriction from clogged filters reduces engine power by 5-15 horsepower and throttles peak RPM breathing, especially noticeable in high-performance naturally aspirated engines that rely on unrestricted airflow. Clean filters ensure optimal air-fuel ratios maintaining proper combustion efficiency and preventing rich conditions that waste fuel and foul spark plugs. High-flow filters reduce intake restriction by 20-50% versus paper filters, freeing 3-8 horsepower on stock engines and more on modified applications with increased airflow demands.",
    sportsCarVariations: "High-performance cotton-gauze filters from K&N, aFe Power, or Injen provide 30-50% better airflow than paper filters while offering washable/reusable construction lasting 50,000+ miles. Oiled foam filters from Uni Filter deliver excellent filtration with minimal restriction for off-road and rally applications. Dry synthetic filters from companies like AEM balance low restriction with superior fine-particle filtration. Racing applications often use foam pre-filters or velocity stacks with fine-mesh screens for maximum airflow in clean track environments. Cold air intakes combine high-flow filters with smooth mandrel-bent tubing and heat shields, adding 5-15 HP by reducing intake air temperatures 10-40°F versus restrictive stock airboxes drawing hot engine bay air."
  },

  "maf sensor": {
    name: "Mass Airflow (MAF) Sensor",
    category: "Intake & Air Filtration System",
    function: "Measures mass of air entering engine so ECU can calculate proper fuel injection amount.",
    location: "Between air filter and throttle body in intake tube.",
    howItWorks: "Hot-wire or hot-film sensor measures air density and temperature. Air flowing past sensor cools heated element. More airflow = more cooling. ECU monitors voltage/resistance change to calculate air mass in grams/second.",
    symptomsOfFailure: [
      "Check engine light (MAF codes)",
      "Rough idle or stalling",
      "Hesitation during acceleration",
      "Poor fuel economy",
      "Black smoke from exhaust",
      "Hard starting"
    ],
    maintenanceInterval: "Clean with MAF cleaner every 30,000-50,000 miles. Replace if damaged or reading incorrectly. Should last 100,000+ miles.",
    averageCost: "$200-$400 (Parts: $150-$350, Labor: $50-$100)",
    difficultyLevel: "Beginner",
    relatedParts: ["Air Filter", "Throttle Body", "O2 Sensors", "ECU"],
    safetyWarnings: "Dirty or failed MAF causes rich/lean running, damaging catalytic converter. Clean carefully - sensor element is fragile.",
    vehicleType: ["Gas", "Hybrid", "Performance"],
    performanceImpact: "MAF sensor accuracy is critical for optimal engine performance - contaminated sensors reading 5-15% low cause lean conditions robbing 5-20 horsepower and creating hesitation under load. Properly calibrated MAF sensors enable precise air-fuel ratio control maintaining stoichiometric 14.7:1 ratios for maximum power and efficiency. Oversized or upgraded MAF sensors accommodate increased airflow from performance modifications (forced induction, ported heads) reading up to 500+ grams/second versus 200-300 g/s for stock sensors.",
    sportsCarVariations: "Upgraded MAF sensors from companies like Pro-M, C&L, or Granatelli support higher airflow ranges for supercharged/turbocharged applications measuring 600-1,000+ g/s airflow. Mass air conversion kits retrofit MAF-based tuning onto older speed-density systems allowing easier tuning and better drivability. Some performance builds use MAP (Manifold Absolute Pressure) sensor speed-density tuning eliminating MAF entirely for unrestricted intake flow and simpler piping. Racing applications often delete MAF sensors running alpha-N or speed-density programming relying on throttle position and RPM with custom fuel maps. Regular cleaning with electronics-safe MAF cleaner maintains accuracy critical for performance tuning - contamination from oiled air filters is common issue requiring periodic maintenance."
  },

  "throttle body": {
    name: "Throttle Body",
    category: "Intake & Air Filtration System",
    function: "Controls airflow into engine based on accelerator pedal input, regulating engine speed and power.",
    location: "Between intake tube and intake manifold.",
    howItWorks: "Butterfly valve opens/closes electronically (drive-by-wire) or via cable (older vehicles). Throttle position sensor monitors valve angle. Idle air control or electronic motor maintains idle speed. More open = more air = more power.",
    symptomsOfFailure: [
      "Rough or high idle",
      "Hesitation or stumble on acceleration",
      "Check engine light (throttle codes)",
      "Reduced power",
      "Stalling",
      "Poor fuel economy"
    ],
    maintenanceInterval: "Clean carbon buildup every 50,000-75,000 miles. Should last vehicle lifetime unless electronic failure.",
    averageCost: "$300-$600 (Parts: $200-$450, Labor: $100-$150). Cleaning: $75-$150.",
    difficultyLevel: "Intermediate",
    relatedParts: ["MAF Sensor", "Intake Manifold", "Accelerator Pedal", "IAC Valve"],
    safetyWarnings: "Electronic throttle body failure can cause sudden loss of power or stuck throttle. Carbon buildup affects idle quality and response.",
    vehicleType: ["Gas", "Hybrid", "Performance"],
    performanceImpact: "Throttle body diameter directly limits maximum airflow - stock bodies (60-70mm) restrict breathing on modified engines while larger units (75-90mm+) flow 25-40% more air supporting higher horsepower levels. Carbon buildup on throttle plate reduces effective diameter by 3-5mm creating rough idle and throttle response lag during partial-throttle transitions. Clean, properly sized throttle bodies ensure crisp throttle response and eliminate airflow bottlenecks that limit power output at high RPM.",
    sportsCarVariations: "Performance throttle bodies from Skunk2, BBK, or Accufab feature larger bores (75-102mm vs. 60-70mm stock) flowing enough air to support 400-600+ HP on naturally aspirated engines. Ported and polished throttle bodies smooth airflow transitions adding 2-5 HP through reduced turbulence. Individual throttle bodies (ITBs) give each cylinder its own throttle maximizing airflow and throttle response - setups from Jenvey, Weber, or Kinsler deliver instantaneous throttle response and aggressive intake sound. Electronic throttle body controllers from Sprint Booster or Pedal Commander adjust throttle mapping for sharper response eliminating drive-by-wire lag. Racing applications often use cable-actuated throttle bodies eliminating electronic complexity and potential failure points."
  },

  "intake manifold": {
    name: "Intake Manifold",
    category: "Intake & Air Filtration System",
    function: "Distributes air (or air/fuel mixture) evenly from throttle body to each cylinder.",
    location: "Top or side of engine, bolted to cylinder head(s).",
    howItWorks: "Aluminum or plastic plenum with runners to each intake port. Variable-length intake uses flaps/valves to optimize airflow at different RPM. Port fuel injection sprays fuel at intake ports. Direct injection has no fuel in manifold.",
    symptomsOfFailure: [
      "Rough idle or misfires",
      "Vacuum leaks (hissing sound)",
      "Check engine light",
      "Loss of power",
      "Poor fuel economy",
      "Coolant leak (if integrated coolant passages)"
    ],
    maintenanceInterval: "Inspect gaskets every 60,000-100,000 miles. Carbon cleaning for direct injection engines. Replace if cracked.",
    averageCost: "$400-$800 (Parts: $200-$500, Labor: $200-$300)",
    difficultyLevel: "Intermediate",
    relatedParts: ["Throttle Body", "Fuel Injectors", "PCV Valve", "Intake Gaskets"],
    safetyWarnings: "Vacuum leaks cause lean condition and rough running. Cracked plastic manifolds common on some engines. Carbon buildup reduces power in direct injection engines.",
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"],
    performanceImpact: "Intake manifold design affects powerband characteristics and volumetric efficiency - long runners optimize low-RPM torque while short runners favor high-RPM horsepower. Variable-length intake systems provide 10-15% torque gains across 1,500-4,500 RPM range by switching runner length electronically. Smooth, unrestricted plenum and runner flow is critical - rough casting imperfections or carbon buildup reduce airflow by 5-15% robbing 10-25 HP. Runner length and diameter tuning creates resonance effects boosting cylinder filling at specific RPM ranges.",
    sportsCarVariations: "Performance intake manifolds from Skunk2, Edelbrock, or Holley feature optimized runner lengths, larger plenums, and smooth port finishes delivering 5-15 HP gains through improved airflow. Ported and polished manifolds remove casting imperfections adding 3-8 HP. Aftermarket manifolds often use lightweight aluminum construction (vs. heavy cast iron or plastic stock) saving 10-25 lbs. Individual runner designs maximize airflow separation preventing cylinder robbing. Some racing manifolds incorporate nitrous oxide or methanol injection bungs. High-performance applications may use sheet metal fabricated manifolds with custom runner lengths tuned for specific RPM ranges. Variable runner systems from OEM performance divisions (BMW M, AMG) actively optimize powerband width providing both low-end torque and high-RPM power."
  },

  "pcv valve": {
    name: "PCV Valve (Positive Crankcase Ventilation)",
    category: "Intake & Air Filtration System",
    function: "Vents crankcase pressure and blow-by gases back into intake for combustion, preventing oil leaks and emissions.",
    location: "In valve cover or crankcase, connected to intake manifold via hose.",
    howItWorks: "One-way valve allows crankcase vapors to flow into intake during vacuum (idle/cruise). Prevents backflow during boost or acceleration. Reduces crankcase pressure, preventing oil seal leaks. Burns vapors instead of venting to atmosphere.",
    symptomsOfFailure: [
      "Oil leaks from seals or gaskets",
      "Excessive oil consumption",
      "Rough idle",
      "Whistling or hissing noise",
      "Check engine light",
      "Sludge buildup in engine"
    ],
    maintenanceInterval: "Replace every 30,000-60,000 miles. Inexpensive preventive maintenance.",
    averageCost: "$20-$75 (Parts: $10-$30, Labor: $10-$45). Often DIY.",
    difficultyLevel: "Beginner",
    relatedParts: ["Valve Cover", "Intake Manifold", "Crankcase Breather", "Engine Oil"],
    safetyWarnings: "Stuck PCV valve causes pressure buildup, blowing out gaskets and seals. Replace regularly to prevent expensive oil leaks.",
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"],
    performanceImpact: "Properly functioning PCV system prevents crankcase pressure buildup that can cost 2-5 horsepower through increased parasitic losses from pressurized crankcase fighting piston movement. Clogged PCV valves create excessive crankcase pressure blowing out seals and gaskets, leading to oil consumption that fouls spark plugs and reduces performance. In turbocharged applications, PCV system must handle increased blow-by gases - inadequate venting causes oil leaks and turbo seal failure from pressure backing into turbo oil drain.",
    sportsCarVariations: "Performance PCV systems from Radium Engineering or Moroso use catch cans separating oil from crankcase vapors before returning clean air to intake, preventing oil buildup in intake manifold and intercoolers. Turbocharged and supercharged engines benefit from dual catch can setups handling higher blow-by volumes. Baffled catch cans use internal filters and baffles extracting 90-95% of oil mist. Racing applications may use vacuum pump systems actively evacuating crankcase to -5 to -15 inHg vacuum, reducing parasitic losses and improving ring seal for 5-15 HP gains. Some performance builds vent to atmosphere (not street legal) using breather filters on valve covers eliminating intake contamination. High-performance PCV valves from companies like BMR use larger orifices flowing 50-100% more volume accommodating built engines with increased blow-by."
  },

  "egr valve": {
    name: "EGR Valve (Exhaust Gas Recirculation)",
    category: "Intake & Air Filtration System",
    function: "Recirculates small amount of exhaust gas into intake to reduce combustion temperature and NOx emissions.",
    location: "Between exhaust manifold and intake manifold.",
    howItWorks: "ECU-controlled valve opens under cruise/light load, allowing inert exhaust gas to dilute intake charge. Lower combustion temps reduce nitrogen oxide formation. Closed at idle and wide-open throttle for performance.",
    symptomsOfFailure: [
      "Check engine light (EGR codes)",
      "Rough idle",
      "Engine knocking or pinging",
      "Reduced fuel economy",
      "Failed emissions test",
      "Loss of power"
    ],
    maintenanceInterval: "Clean carbon buildup every 50,000-80,000 miles. Replace if valve sticks. Diesel EGR systems clog faster.",
    averageCost: "$250-$500 (Parts: $150-$350, Labor: $100-$150). Cleaning: $75-$150.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Intake Manifold", "Exhaust Manifold", "EGR Cooler (diesel)", "Catalytic Converter"],
    safetyWarnings: "Stuck-open EGR causes rough idle and power loss. Stuck-closed causes higher combustion temps, potential knock, and failed emissions. Common failure on high-mileage diesels.",
    vehicleType: ["Gas", "Diesel"],
    performanceImpact: "EGR systems reduce available oxygen in intake charge by 5-15% during cruise conditions, slightly limiting power potential though this occurs outside performance driving situations. Stuck-open EGR valves contaminate intake with soot and carbon reducing airflow by 10-20% and robbing 15-30 horsepower while causing rough running. Carbon buildup in intake manifold from EGR creates restrictions equivalent to partially closed throttle, significantly impacting throttle response and power delivery especially in diesel engines.",
    sportsCarVariations: "Performance applications often delete EGR systems entirely (not street legal) eliminating intake contamination and freeing 2-5 HP while reducing intake manifold carbon buildup. EGR delete kits from companies like Mishimoto or BD Diesel include block-off plates and tuning to disable EGR codes. Race engines never use EGR prioritizing maximum power over emissions compliance. Some diesel performance builds upgrade to larger EGR coolers from companies like XDP preventing coolant contamination common with stock coolers. High-performance gasoline engines may retain EGR for emissions compliance but use electronic programming limiting EGR flow to minimum required levels maximizing available oxygen for power. Intake manifold cleaning services or walnut blasting remove carbon deposits restoring lost performance on engines with EGR-induced buildup."
  },

  // ========== LIGHTING SYSTEM (6 parts) ==========
  "headlight bulbs": {
    name: "Headlight Bulbs (Halogen / HID / LED)",
    category: "Lighting System",
    function: "Illuminate road ahead for nighttime and low-visibility driving.",
    location: "Front of vehicle in headlight assemblies.",
    howItWorks: "Halogen: tungsten filament heated to incandescence (~1,000-1,500 lumens). HID: electric arc through xenon gas (~3,000 lumens, takes time to warm up). LED: semiconductor diodes (~2,000-4,000 lumens, instant on, long-lasting).",
    symptomsOfFailure: [
      "Dim or flickering light",
      "One headlight out",
      "Yellowish or discolored output",
      "Condensation in housing",
      "Bulb warning light",
      "Intermittent operation"
    ],
    maintenanceInterval: "Halogen: 500-1,000 hours. HID: 2,000-3,000 hours. LED: 10,000-50,000+ hours. Replace in pairs for even output.",
    averageCost: "$20-$200 per pair (Halogen: $20-$60, HID: $50-$150, LED: $100-$300)",
    difficultyLevel: "Beginner",
    relatedParts: ["Headlight Assembly", "Headlight Switch", "Ballast (HID)", "Wiring Harness"],
    safetyWarnings: "Driving with one headlight is illegal and dangerous. Don't touch halogen bulb glass with bare fingers - oils cause hot spots and failure. HID ballasts operate at high voltage.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Headlight brightness and beam pattern directly affect nighttime driving confidence and safety during high-speed driving - inadequate lighting limits corner entry speeds by 10-20% due to reduced visibility of apex points and track edges. Proper lighting placement and focus prevent glare that fatigues drivers during extended night sessions. LED and HID bulbs drawing 35-55W consume less power than 55-65W halogens, reducing alternator load and freeing 0.5-1 HP while providing 100-150% more light output for improved visibility.",
    sportsCarVariations: "High-performance LED bulbs from Philips, Osram, or Morimoto deliver 4,000-6,000 lumens with 5,000-6,000K color temperature providing daylight-like visibility for night driving and racing. Rally and endurance racing applications use auxiliary high-intensity LED or HID light bars from Rigid Industries, KC HiLites, or Hella adding 10,000-30,000 lumens for extreme visibility in dark conditions. Upgraded bulbs with focused beam patterns improve road illumination by 50-80% versus stock. Some track cars remove headlights entirely for weight savings and improved aerodynamics when only daylight running is planned. Performance street cars benefit from selective yellow bulbs (3,000K) for fog lights cutting through rain and mist better than white light. Projector-style retrofits with Bi-xenon or Bi-LED modules provide sharp cutoff and better light distribution than reflector housings."
  },

  "taillight bulbs": {
    name: "Taillight / Brake Light Bulbs",
    category: "Lighting System",
    function: "Signal vehicle presence, braking, and turning to drivers behind you.",
    location: "Rear of vehicle in taillight assemblies.",
    howItWorks: "Dual-filament bulbs: dim filament for taillights, bright filament for brake lights. Separate bulbs for turn signals (amber or red). LED taillights use multiple diodes per function. Activated by light switch, brake pedal, or turn signal stalk.",
    symptomsOfFailure: [
      "Bulb out warning light",
      "Non-functional brake/tail/turn lights",
      "Hyperflashing turn signals (bulb out)",
      "Dim lights",
      "Flickering",
      "Failed inspection"
    ],
    maintenanceInterval: "Replace as needed. Bulbs: 500-2,000 hours. LED: 10,000-50,000+ hours.",
    averageCost: "$10-$40 per bulb (Incandescent: $5-$15, LED: $20-$80)",
    difficultyLevel: "Beginner",
    relatedParts: ["Taillight Assembly", "Turn Signal Switch", "Brake Light Switch", "Wiring"],
    safetyWarnings: "Non-functional brake lights extremely dangerous - rear-end collision risk. Check lights regularly. Hyperflashing usually indicates bulb out.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Bright, responsive brake lights with fast illumination times (LED: <0.1 seconds vs. 0.2 seconds incandescent) provide following drivers with 20-30 feet additional stopping distance warning at highway speeds, critical during emergency braking situations. Clear, highly visible taillights improve vehicle conspicuity during night racing or spirited driving reducing rear-end collision risk. LED bulbs draw 80% less current (5-10W vs. 20-30W incandescent) reducing electrical system load.",
    sportsCarVariations: "High-intensity LED taillight bulbs from Diode Dynamics, Vleds, or Morimoto provide 200-400% brighter output than stock incandescent bulbs for maximum visibility to following traffic. Performance applications often use sequential LED turn signals creating eye-catching animation that improves signal visibility. Racing applications may use simplified single-function LED arrays optimized for brightness while reducing weight by 50-70% versus complex OEM assemblies. Some track cars remove all rear lighting for weight savings when only daylight running is planned. Smoked or tinted taillight lenses (carefully chosen to maintain legal brightness minimums) provide aggressive styling while maintaining function. Third brake lights mounted at spoiler height improve visibility especially for low-following vehicles."
  },

  "headlight assembly": {
    name: "Headlight Assembly (Housing & Lens)",
    category: "Lighting System",
    function: "Contains and focuses headlight bulbs, provides mounting and weather sealing.",
    location: "Front corners of vehicle.",
    howItWorks: "Reflective housing focuses light forward. Clear polycarbonate or glass lens protects bulbs. Projector-style uses lens and cutoff shield for sharp beam pattern. Reflector-style uses parabolic mirror. Sealed beam = bulb and housing are one unit.",
    symptomsOfFailure: [
      "Cloudy, yellowed, or hazy lens",
      "Moisture or condensation inside",
      "Cracked or broken lens",
      "Poor light output",
      "Misaligned beam pattern",
      "Damaged mounting tabs"
    ],
    maintenanceInterval: "Lens restoration every 3-5 years if oxidized. Assembly: lifetime unless damaged. Restore or replace for best light output.",
    averageCost: "$150-$600 per assembly (Economy: $100-$250, OEM: $300-$1,000+). Restoration: $50-$150.",
    difficultyLevel: "Beginner",
    relatedParts: ["Headlight Bulbs", "Headlight Adjuster", "Turn Signal", "Fog Lights"],
    safetyWarnings: "Yellowed lenses reduce light output by 50%+. Moisture inside indicates failed seal. Aftermarket assemblies may have poor beam pattern or DOT compliance.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Clear, properly aimed headlight assemblies with quality optics maximize light output and beam focus - oxidized or scratched lenses scatter light reducing usable illumination by 40-60% hindering high-speed nighttime driving safety. Projector-style housings provide sharper cutoff and better light distribution than reflector designs improving visibility by 30-50% while reducing oncoming driver glare. Aerodynamic headlight shapes contribute to overall vehicle drag coefficient affecting top speed and fuel efficiency.",
    sportsCarVariations: "Performance headlight assemblies from companies like Spyder, Depo, or TYC feature clear lenses, black housings, and projector optics providing aggressive styling and improved light output. Retrofit projector kits from Morimoto, The Retrofit Source, or BLightning allow installation of modern Bi-xenon or LED projectors into older reflector housings, dramatically improving beam pattern and output. Some racing applications use lightweight polycarbonate lenses saving 5-10 lbs per assembly. Track-focused builds may install aerodynamic headlight covers or remove assemblies entirely for weight and drag reduction. Rally cars use stone guards protecting lenses from rock damage. Custom assemblies may integrate LED halos, sequential turn signals, or switchback DRLs for enhanced styling and functionality."
  },

  "turn signal lights": {
    name: "Turn Signal / Indicator Lights",
    category: "Lighting System",
    function: "Signal lane changes and turns to other drivers.",
    location: "Front, side, and rear of vehicle.",
    howItWorks: "Flasher relay pulses current on/off at ~1 Hz. Amber (or red at rear) bulbs flash. Side markers repeat signal on fenders. Some use dedicated flasher module or controlled by body computer.",
    symptomsOfFailure: [
      "Hyperflashing (double-speed flashing)",
      "No flashing or staying solid",
      "One side not working",
      "Bulb out indicator",
      "Dim or flickering",
      "No clicking sound"
    ],
    maintenanceInterval: "Replace bulbs as needed. Flasher relay: lifetime unless failed.",
    averageCost: "$10-$30 per bulb. Flasher relay: $10-$40.",
    difficultyLevel: "Beginner",
    relatedParts: ["Flasher Relay", "Turn Signal Switch", "Hazard Switch", "Body Control Module"],
    safetyWarnings: "Non-functional turn signals illegal and dangerous. Hyperflashing indicates bulb out. Some LED bulb upgrades require load resistors or LED flasher relay.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Properly functioning turn signals are critical safety equipment during aggressive lane changes and passing maneuvers at speed - failed signals increase accident risk significantly. LED turn signal bulbs illuminate 0.2 seconds faster than incandescent providing additional reaction time for surrounding traffic. Clear, bright signals improve vehicle conspicuity during spirited driving and track sessions where rapid directional changes occur.",
    sportsCarVariations: "High-intensity LED turn signal bulbs from Diode Dynamics or VLEDS provide 300-500% brighter output than stock bulbs for maximum visibility during performance driving. Sequential turn signals create distinctive sweeping animation improving signal visibility and adding premium styling. Performance vehicles may use side mirror-mounted turn signals replacing or supplementing fender markers for better visibility to adjacent traffic. LED flasher relays from companies like Diode Dynamics eliminate hyperflashing when using LED bulbs while maintaining proper flash rate. Some racing applications simplify turn signal systems or remove them entirely for weight savings and reduced electrical complexity. Track day cars benefit from brighter amber bulbs ensuring visibility to other drivers during passing situations."
  },

  "fog lights": {
    name: "Fog Lights / Driving Lights",
    category: "Lighting System",
    function: "Low-mounted auxiliary lights that illuminate road surface in fog, rain, or snow without reflecting back.",
    location: "Front bumper, below headlights.",
    howItWorks: "Wide, flat beam pattern aimed low and outward. Yellow/selective yellow filters reduce glare in fog (optional). Activated by separate switch, usually only with headlights on low beam.",
    symptomsOfFailure: [
      "One or both fog lights not working",
      "Flickering lights",
      "Broken lens",
      "Moisture inside housing",
      "Aim too high (glare)",
      "Switch not activating lights"
    ],
    maintenanceInterval: "Replace bulbs as needed. Housing: lifetime unless damaged.",
    averageCost: "$20-$150 per bulb/assembly (Halogen: $20-$60, LED: $50-$150)",
    difficultyLevel: "Beginner",
    relatedParts: ["Fog Light Switch", "Headlight Switch", "Wiring Relay", "Bumper"],
    safetyWarnings: "Fog lights aimed too high cause glare. Use only in poor visibility. Not for normal night driving. Some jurisdictions restrict use.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Properly aimed fog lights with selective yellow lenses (3,000K) cut through fog, rain, and mist up to 40% better than white light improving low-visibility driving safety. Low mounting position illuminates road surface immediately ahead of vehicle helping identify corner apex and track edges during night racing in adverse weather. Bright fog lights drawing 55W can marginally increase alternator load though impact on performance is negligible.",
    sportsCarVariations: "High-output LED fog lights from Diode Dynamics, Morimoto, or Rigid Industries deliver 2,000-4,000 lumens providing vastly superior illumination versus 700-1,000 lumen halogen units. Selective yellow LED bulbs (3,000K) or filters optimize visibility in rain and fog common during endurance racing. Rally cars use ultra-bright auxiliary driving lights (50,000+ lumens total) mounted in grilles or roof racks for extreme night-stage illumination. Some performance builds convert fog light locations to brake cooling ducts removing lighting for improved brake temperatures. Track-focused vehicles may use fog light positions for auxiliary oil cooler or intercooler ducting prioritizing performance over lighting. DTM-style fog light position brake cooling is common on time attack and road racing vehicles."
  },

  "daytime running lights": {
    name: "Daytime Running Lights (DRL)",
    category: "Lighting System",
    function: "Automatic low-intensity lights that improve vehicle visibility during daylight hours.",
    location: "Front of vehicle, often integrated with headlights or separate LED strips.",
    howItWorks: "Automatically illuminate when vehicle running and transmission in gear. Usually dimmed headlights (~50-80% power) or dedicated LED strips. Turn off when headlights on or parking brake engaged.",
    symptomsOfFailure: [
      "DRLs not illuminating",
      "DRLs stay on with headlights",
      "One side not working",
      "DRL warning light",
      "Blown fuse",
      "Module failure"
    ],
    maintenanceInterval: "LED DRLs: 10,000-50,000 hours. Halogen: 500-1,000 hours. Module: lifetime unless failed.",
    averageCost: "$50-$300 (DRL module: $50-$150, LED strips: $100-$400)",
    difficultyLevel: "Intermediate",
    relatedParts: ["DRL Module/Relay", "Headlights", "Body Control Module", "Light Switch"],
    safetyWarnings: "DRLs reduce daytime accidents by improving visibility. Required by law in Canada and Europe. Common module failure in some vehicles.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "DRLs improve vehicle conspicuity reducing accident risk by 5-10% during daytime driving though they have minimal direct performance impact. LED DRLs draw only 5-15W versus 40-60W for halogen-based systems, reducing alternator load and freeing fractional horsepower. Some high-performance vehicles disable DRLs to reduce electrical system complexity and eliminate unwanted lighting during track use.",
    sportsCarVariations: "Aftermarket LED DRL strips from companies like Audi-style modules, Oracle Lighting, or Diode Dynamics provide distinctive styling while consuming minimal power (3-10W total). Custom DRL installations often use flexible LED strips creating signature lighting patterns that enhance vehicle identity. Performance builds may program DRLs to switch off during track mode eliminating unnecessary lighting and electrical load. Some enthusiasts retrofit adaptive DRLs that dim or brighten based on ambient light conditions. Racing applications typically delete DRL systems entirely removing electrical components and associated wiring for weight savings (1-3 lbs) and simplified wiring harnesses. Track day cars may retain DRLs for improved visibility to other drivers during multi-car sessions."
  },

  // ========== TIRES & WHEELS SYSTEM (5 parts) ==========
  "tires": {
    name: "Tires",
    category: "Tires & Wheels System",
    function: "Provide traction, support vehicle weight, absorb road shocks, and transmit steering/braking/acceleration forces.",
    location: "Mounted on wheels at all four corners.",
    howItWorks: "Rubber compound with tread pattern molded into carcass (plies/belts). Air pressure provides load support. Tread grooves channel water (hydroplaning prevention). Contact patch transfers forces between vehicle and road.",
    symptomsOfFailure: [
      "Uneven or excessive tread wear",
      "Vibration or shaking",
      "Bulges or bubbles in sidewall",
      "Cracks or dry rot",
      "Low tire pressure warning",
      "Poor traction in rain/snow"
    ],
    maintenanceInterval: "Replace when tread depth below 4/32\" (2/32\" legal minimum). Rotate every 5,000-7,500 miles. Typical lifespan: 25,000-60,000 miles.",
    averageCost: "$400-$1,200 for set of 4 (Economy: $300-$600, Mid-range: $600-$1,000, Performance/truck: $800-$2,000+)",
    difficultyLevel: "Intermediate",
    relatedParts: ["Wheels", "TPMS Sensors", "Wheel Alignment", "Tire Valve Stems"],
    safetyWarnings: "Worn tires lose wet traction dramatically. Check tread depth with penny test. Maintain proper pressure for even wear and fuel economy. Aged tires (6+ years) become dangerous even with good tread.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Tire compound and tread design fundamentally determine grip levels - performance tires with sticky compounds provide 15-30% more cornering grip and 10-20 feet shorter braking distances versus all-season tires though they wear 2-3x faster. Proper tire pressure is critical - underinflation by 5 PSI reduces cornering grip by 10-15% and causes excessive heat buildup leading to failure, while overinflation reduces contact patch size harming grip. Tire width directly affects grip - upgrading from 225mm to 255mm width adds approximately 13% more contact patch area typically improving dry grip by 8-12%.",
    sportsCarVariations: "Ultra-high performance summer tires from Michelin Pilot Sport 4S, Bridgestone Potenza S-04 Pole Position, or Continental ExtremeContact Sport provide maximum dry/wet grip for spirited street driving with 200+ treadwear ratings. Extreme performance tires like Bridgestone Potenza RE-71RS, Yokohama Advan A052, or Falken Azenis RT660 offer competition-level grip (40-100 treadwear) for autocross and track days generating 1.2-1.4g cornering forces. Track-only slick tires from Hoosier, Goodyear Eagle, or Pirelli P Zero Trofeo R eliminate tread grooves maximizing contact patch for 1.5-1.8g+ grip levels. Lightweight construction reduces unsprung weight - some performance tires weigh 20-30% less than comparable all-seasons improving suspension response. Wider tire fitments (285-335mm) combined with aggressive alignment settings maximize mechanical grip for competitive motorsports."
  },

  "wheels": {
    name: "Wheels (Rims)",
    category: "Tires & Wheels System",
    function: "Mount tires, transfer forces from hub to tire, and support vehicle weight.",
    location: "Bolted to wheel hubs at each corner.",
    howItWorks: "Steel or aluminum alloy disc with rim flange for tire bead. Lug nuts/bolts secure wheel to hub. Center bore aligns with hub. Offset determines wheel position relative to suspension. Proper fitment critical for handling and clearance.",
    symptomsOfFailure: [
      "Bent or cracked wheel",
      "Vibration while driving",
      "Air leaks at bead",
      "Corrosion or flaking finish",
      "Wobbling wheel",
      "Noise from wheel area"
    ],
    maintenanceInterval: "Inspect for damage annually or after hitting potholes. Clean regularly to prevent brake dust buildup. Should last vehicle lifetime unless damaged.",
    averageCost: "$100-$500 per wheel (Steel: $50-$150, Alloy: $100-$300, Forged performance: $300-$1,000+)",
    difficultyLevel: "Intermediate",
    relatedParts: ["Tires", "Lug Nuts", "Wheel Bearings", "Hub Caps"],
    safetyWarnings: "Bent wheel causes vibration and tire damage. Cracked wheel can fail catastrophically. Use torque wrench for proper lug nut torque. Aftermarket wheels must match OEM specs (diameter, width, offset, center bore, bolt pattern).",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Wheel weight directly affects unsprung mass and suspension response - lightweight wheels reduce rotational inertia improving acceleration, braking, and handling response. Reducing wheel weight by 1 lb per corner is equivalent to removing 5-7 lbs of static weight from the vehicle. Wheel width determines maximum tire size - wider wheels (8.5-11\") accommodate wider tires (245-315mm) increasing contact patch and grip by 15-30%. Proper offset and backspacing ensure correct suspension geometry and prevent tire rubbing during cornering.",
    sportsCarVariations: "Forged aluminum wheels from companies like BBS, Enkei, Rays (Volk Racing), or HRE reduce weight by 30-50% versus cast wheels (saving 5-15 lbs per corner) dramatically improving acceleration, braking, and suspension compliance. Flow-formed wheels from companies like Apex, Konig, or TSW offer near-forged strength at lower cost. Monoblock forged construction from BBS FI-R or HRE P101 provides ultimate strength-to-weight ratios for track use. Magnesium wheels from Marchesini or OZ Racing save additional 20-30% weight versus aluminum though they require special maintenance. Carbon fiber wheels from companies like Carbon Revolution achieve extreme 40-60% weight reduction though at premium cost ($10,000+ per set). Track-focused setups use 18-19\" diameter wheels versus larger 20-22\" sizes reducing tire sidewall height and unsprung weight while maintaining adequate tire selection for performance rubber."
  },

  "tpms sensors": {
    name: "Tire Pressure Monitoring System (TPMS) Sensors",
    category: "Tires & Wheels System",
    function: "Monitor tire pressure and temperature, alerting driver to underinflation.",
    location: "Inside tire, attached to valve stem or mounted to wheel.",
    howItWorks: "Battery-powered sensor transmits pressure/temperature data wirelessly to vehicle computer at ~60-second intervals. Direct TPMS: sensor in each wheel. Indirect TPMS: uses ABS sensors to detect rolling radius differences. Warning light illuminates if pressure drops 25% below recommended.",
    symptomsOfFailure: [
      "TPMS warning light",
      "Sensor not reading pressure",
      "Dead battery in sensor",
      "Sensor damaged during tire service",
      "Intermittent readings",
      "Fault code after tire rotation"
    ],
    maintenanceInterval: "Battery lasts 5-10 years. Replace sensor when battery dies. Relearn procedure required after rotation or replacement.",
    averageCost: "$50-$150 per sensor (Parts: $30-$100, Labor: $20-$50). Relearn: $20-$40.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Tires", "Valve Stems", "Wheels", "Vehicle Computer"],
    safetyWarnings: "Underinflated tires cause poor handling, increased wear, and blowout risk. Don't ignore TPMS warning. Properly functioning TPMS required for safety and may be required for inspection.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Maintaining optimal tire pressure (monitored by TPMS) is critical for maximum grip and handling - underinflation by just 5 PSI reduces cornering performance by 10-15% and increases tire temperatures risking failure during aggressive driving. Proper inflation ensures even contact patch loading maximizing available mechanical grip. TPMS helps prevent dangerous blowouts during high-speed driving or track sessions where tire stresses are extreme.",
    sportsCarVariations: "Performance TPMS sensors from aftermarket manufacturers support higher pressure ranges (60+ PSI) required for competition tires versus standard 35-45 PSI sensors. Some racing applications delete TPMS entirely saving 0.5-1 lb per wheel and eliminating sensor failure concerns, though drivers must manually verify pressures before each session. Track-focused builds may use analog tire pressure gauges and pyrometers for more accurate pressure and temperature monitoring than TPMS provides. High-end systems from companies like Race Technology integrate TPMS data with data acquisition systems logging pressure and temperature variations during track sessions for setup optimization. Performance enthusiasts often set custom TPMS warning thresholds via aftermarket tools matching their specific tire pressure requirements for street versus track use."
  },

  "wheel alignment": {
    name: "Wheel Alignment",
    category: "Tires & Wheels System",
    function: "Adjustment of suspension angles to ensure wheels point in optimal direction for even tire wear and straight tracking.",
    location: "Service procedure adjusting suspension components.",
    howItWorks: "Technician adjusts camber (vertical tilt), caster (steering axis tilt), and toe (parallel alignment). Alignment machine measures angles. Adjustments made via eccentric bolts, shims, or adjustment sleeves. Proper alignment ensures tires roll straight and parallel.",
    symptomsOfFailure: [
      "Vehicle pulls to one side",
      "Uneven or rapid tire wear",
      "Steering wheel off-center when driving straight",
      "Steering wheel vibration",
      "Wandering or loose steering",
      "Squealing tires in turns"
    ],
    maintenanceInterval: "Check alignment annually or every 10,000-12,000 miles. Always align after suspension work, hitting curbs/potholes, or with uneven tire wear.",
    averageCost: "$75-$200 (Front: $50-$100, Four-wheel: $100-$200). Lifetime alignment packages available.",
    difficultyLevel: "Advanced",
    relatedParts: ["Tires", "Suspension Components", "Steering Components", "Control Arms"],
    safetyWarnings: "Improper alignment causes rapid tire wear, costing hundreds in premature replacement. Reduces fuel economy and handling. Always align after suspension repairs.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Alignment settings fundamentally determine handling characteristics and tire wear - aggressive negative camber (-2 to -4 degrees) maximizes cornering grip by keeping tire flat during body roll but accelerates inner-edge tire wear. Toe settings affect turn-in response and stability - slight toe-out (1/16-1/8\") quickens steering response while toe-in improves straight-line stability. Proper caster angle (typically +4 to +7 degrees) provides steering feel and self-centering force. Track-focused alignments sacrifice tire longevity for maximum cornering performance.",
    sportsCarVariations: "Performance alignments use aggressive negative camber (-2.5 to -4 degrees vs. -0.5 to -1.5 stock) maximizing tire contact during cornering generating 8-15% more grip. Adjustable camber plates from Ground Control, Vorshlag, or SPL Parts allow custom camber settings beyond factory ranges. Track alignments often use minimal toe (0 to 1/16\" toe-out front) reducing tire scrub and improving turn-in. Racing setups may use asymmetric alignments with more negative camber on outside wheels (in road course direction). Corner weight balancing and ride height adjustments complement alignment for optimal weight distribution. Laser alignment systems from companies like Hunter Engineering provide 0.01-degree accuracy critical for competition setups. Some enthusiasts maintain separate alignment specs for street (moderate settings, even wear) versus track (aggressive settings, maximum grip) use swapping between them seasonally."
  },

  "wheel hub assembly": {
    name: "Wheel Hub Assembly",
    category: "Tires & Wheels System",
    function: "Houses wheel bearing, provides mounting surface for wheel and brake rotor, contains ABS sensor.",
    location: "Behind wheel, connects suspension to wheel.",
    howItWorks: "Sealed unit with pressed-in bearing, studs or bolt holes for wheel mounting, flange for brake rotor. ABS tone ring or magnetic encoder provides wheel speed signal. Non-serviceable on modern vehicles - replace as assembly when bearing fails.",
    symptomsOfFailure: [
      "Grinding or humming noise",
      "Wheel play or wobble",
      "ABS warning light",
      "Vibration through steering",
      "Uneven tire wear",
      "Excessive heat from wheel area"
    ],
    maintenanceInterval: "Sealed bearings last 75,000-150,000+ miles. Replace when noisy or loose. No regular maintenance.",
    averageCost: "$150-$400 per hub (Parts: $75-$250, Labor: $75-$150)",
    difficultyLevel: "Intermediate",
    relatedParts: ["Wheel Bearings", "ABS Sensor", "Brake Rotor", "Suspension"],
    safetyWarnings: "CRITICAL: Failed hub bearing can cause wheel to separate. Replace immediately if noisy or loose. Torque hub nut to specification.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Wheel bearing condition affects unsprung rotating mass and suspension precision - worn bearings with excessive play (>0.005\") allow wheel movement independent of suspension causing unpredictable handling and reducing braking effectiveness by 5-10%. Tight, low-friction bearings minimize parasitic drag losses improving acceleration and fuel economy marginally. Failed bearings generate excessive heat potentially damaging brake components and ABS sensors mounted in hub assembly.",
    sportsCarVariations: "High-performance wheel hub assemblies from companies like Timken, SKF, or NSK use premium bearing materials and tighter tolerances providing longer life under extreme cornering loads (2.0g+) common in track use. Lightweight aluminum hubs save 1-3 lbs per corner versus cast iron units reducing unsprung weight improving suspension response. Some racing applications use serviceable tapered roller bearings allowing bearing inspection and adjustment versus sealed units. Performance builds often upgrade to larger-diameter wheel studs (14mm vs. 12mm) with higher-grade hardware preventing stud failure under extreme loads. Track-focused hubs may incorporate provisions for brake cooling ducts or auxiliary sensors. Proper hub nut torque (typically 150-250 ft-lbs depending on application) is critical - under-torquing allows bearing movement while over-torquing preloads bearings causing premature failure."
  },

  // ========== EXHAUST & EMISSIONS SYSTEM (6 parts) ==========
  "catalytic converter": {
    name: "Catalytic Converter",
    category: "Exhaust & Emissions System",
    function: "Converts harmful exhaust gases (CO, NOx, HC) into less harmful emissions (CO2, N2, H2O) through chemical reaction.",
    location: "In exhaust system between engine and muffler.",
    howItWorks: "Honeycomb ceramic substrate coated with platinum, palladium, rhodium. High temperature (400-800°F) activates catalysts. Oxidation catalyst converts CO and HC to CO2 and H2O. Reduction catalyst converts NOx to N2 and O2. Three-way catalyst does both.",
    symptomsOfFailure: [
      "Check engine light (catalyst efficiency codes)",
      "Rotten egg smell",
      "Reduced power and acceleration",
      "Failed emissions test",
      "Rattling noise from exhaust",
      "Overheating exhaust"
    ],
    maintenanceInterval: "Should last 100,000-150,000+ miles. No regular maintenance. Replace if damaged or efficiency low.",
    averageCost: "$800-$2,500 (OEM: $1,200-$2,500, Aftermarket: $400-$1,200, Labor: $100-$400)",
    difficultyLevel: "Intermediate",
    relatedParts: ["O2 Sensors", "Exhaust Manifold", "Muffler", "Exhaust Pipes"],
    safetyWarnings: "Removed or gutted cat is illegal and causes CEL. Stolen cats common (contains precious metals). Failed cat can melt down, causing exhaust blockage. Running rich/misfires damages cat.",
    vehicleType: ["Gas", "Hybrid", "Diesel"],
    performanceImpact: "Stock catalytic converters create 15-30% exhaust flow restriction, reducing peak horsepower by 8-15 HP on performance engines. The honeycomb substrate and narrow passages increase backpressure, limiting top-end power and throttle response at high RPM. Clogged or failing catalysts can cost 20-40 HP and dramatically worsen fuel economy by 15-25%. High-flow cats restore most lost power while maintaining emissions compliance, improving exhaust scavenging efficiency and allowing engine to breathe more freely across entire RPM range.",
    sportsCarVariations: "High-flow catalytic converters from Magnaflow, Borla, or Corsa feature larger diameter substrates (5\"-6\" vs. 4\" stock) with 400-600 cell-per-square-inch ceramic cores (vs. 900+ CPSI stock), flowing 70-90% more exhaust while meeting emissions standards. These free up 10-25 horsepower and improve exhaust note. Track-only applications use catalytic converter delete pipes or test pipes, eliminating all restriction for 15-35 HP gains but failing emissions testing. Some race cars use 100-200 CPSI metallic substrate cats rated for 1,500°F+ exhaust temps. Turbocharged builds benefit most from high-flow cats, reducing backpressure that fights turbo spool, improving boost response by 200-400 RPM."
  },

  "oxygen sensors": {
    name: "Oxygen (O2) Sensors",
    category: "Exhaust & Emissions System",
    function: "Monitor oxygen content in exhaust to help ECU maintain optimal air-fuel ratio for emissions and performance.",
    location: "Before catalyst (upstream) and after catalyst (downstream) in exhaust system.",
    howItWorks: "Zirconia sensor generates voltage based on O2 difference between exhaust and atmosphere. Upstream sensor provides real-time feedback for fuel trim. Downstream monitors catalyst efficiency. Wideband sensors measure precise air-fuel ratio.",
    symptomsOfFailure: [
      "Check engine light (O2 sensor codes)",
      "Poor fuel economy",
      "Rough idle",
      "Failed emissions test",
      "Sluggish acceleration",
      "Black smoke from exhaust"
    ],
    maintenanceInterval: "Replace every 60,000-100,000 miles. Upstream sensors fail sooner due to heat/contamination.",
    averageCost: "$150-$400 per sensor (Parts: $50-$250, Labor: $50-$150)",
    difficultyLevel: "Beginner",
    relatedParts: ["Catalytic Converter", "ECU", "Exhaust Manifold", "Fuel Injectors"],
    safetyWarnings: "Failed O2 sensor causes rich running, damaging catalytic converter ($1,000+ repair). Don't ignore codes. Silicone and leaded fuel contaminate sensors.",
    vehicleType: ["Gas", "Hybrid"],
    performanceImpact: "Precise O2 sensor feedback enables ECU to maintain optimal air-fuel ratios within 0.5% of stoichiometric (14.7:1 for gasoline), maximizing power output, fuel economy, and catalyst efficiency. Degraded sensors slow response time from 100ms to 500-1000ms, causing sluggish fuel trim adjustments that cost 5-10% fuel economy and create drivability issues. On modified engines, stock narrowband sensors limit tuning precision to ±10% air-fuel ratio accuracy. Proper sensor function ensures consistent combustion for peak performance and prevents power-robbing lean or rich conditions.",
    sportsCarVariations: "Performance applications use wideband oxygen sensors (Bosch LSU 4.9, AEM X-Series, Innovate Motorsports) that measure precise air-fuel ratios from 10:1 to 20:1 (vs. narrowband's simple rich/lean signal). Wideband sensors enable precise dyno tuning for naturally aspirated engines (typically 12.8:1-13.2:1 for max power) and forced induction builds (11.5:1-12.5:1 under boost). Fast-response sensors update 10-50 times per second for real-time tuning feedback. Standalone ECUs like Haltech, AEM Infinity, or MoTeC use wideband data for closed-loop fuel control even at wide-open throttle, maintaining precise ratios under all conditions. Racing applications may use multiple wideband sensors (one per cylinder bank) to detect individual cylinder lean conditions before detonation damage occurs."
  },

  "muffler": {
    name: "Muffler (Silencer)",
    category: "Exhaust & Emissions System",
    function: "Reduces exhaust noise through sound-dampening chambers and perforated tubes.",
    location: "Near rear of vehicle in exhaust system, before tailpipe.",
    howItWorks: "Sound waves enter chambers with baffles and perforations. Waves reflect, cancel (destructive interference), and absorb. Chambered mufflers use reflection. Straight-through (glasspacks) use absorption material. Balances noise reduction with flow restriction.",
    symptomsOfFailure: [
      "Loud exhaust noise",
      "Rattling or buzzing sound",
      "Rust holes visible",
      "Exhaust leaks",
      "Dragging muffler",
      "Reduced fuel economy"
    ],
    maintenanceInterval: "Should last 5-10 years depending on climate and driving. Rust-prone in salt/moisture climates. Stainless steel lasts longer.",
    averageCost: "$150-$500 (Parts: $75-$350, Labor: $75-$150)",
    difficultyLevel: "Beginner",
    relatedParts: ["Exhaust Pipes", "Resonator", "Tailpipe", "Exhaust Hangers"],
    safetyWarnings: "Loud exhaust may violate noise ordinances. Exhaust leaks allow CO into cabin. Rusted muffler can fall off while driving.",
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"],
    performanceImpact: "Stock mufflers create 8-20% exhaust backpressure through baffles and sound-deadening chambers, costing 5-15 horsepower on performance engines. Restrictive designs slow exhaust gas velocity, reducing scavenging efficiency and hurting top-end power delivery. On turbocharged engines, excessive muffler restriction adds 1-3 PSI of pre-turbine backpressure, slowing spool response by 200-500 RPM and reducing peak boost efficiency. Free-flowing mufflers improve exhaust note while liberating trapped horsepower and improving throttle response across the entire RPM range.",
    sportsCarVariations: "Performance mufflers from Magnaflow, Borla ATAK/S-Type, or Corsa Sport feature straight-through perforated core designs that flow 50-80% more exhaust than stock chambered mufflers while managing sound through absorption materials. These free up 8-18 HP depending on application. Chambered designs like Flowmaster Super 44 provide aggressive V8 rumble with moderate flow improvement. True straight-pipe configurations (muffler delete) maximize flow for 12-25 HP gains but create excessive noise often exceeding 100+ dB. Titanium mufflers from Akrapovic or Remus save 15-30 lbs versus steel units while adding exotic sound. Valved exhaust systems (Borla Active Exhaust, AWE Tuning SwitchPath) use electronic actuators to bypass mufflers under acceleration, combining quiet cruising with track-ready flow."
  },

  "exhaust manifold": {
    name: "Exhaust Manifold / Headers",
    category: "Exhaust & Emissions System",
    function: "Collects exhaust gases from cylinders and directs them into exhaust system.",
    location: "Bolted directly to cylinder head.",
    howItWorks: "Cast iron or stainless steel tubes merge individual cylinder exhaust ports into one collector. Tubular headers use longer equal-length tubes to reduce backpressure and improve scavenging. Manifold withstands extreme heat (1,400°F+).",
    symptomsOfFailure: [
      "Loud ticking or hissing at engine",
      "Exhaust leak smell in cabin",
      "Check engine light (O2 codes)",
      "Loss of power",
      "Failed emissions test",
      "Visible cracks in manifold"
    ],
    maintenanceInterval: "Should last vehicle lifetime. Cast iron manifolds crack from thermal cycling. Replace gaskets if leaking.",
    averageCost: "$400-$1,200 (Manifold: $150-$600, Headers: $300-$1,500, Labor: $250-$600)",
    difficultyLevel: "Advanced",
    relatedParts: ["Exhaust Gaskets", "Catalytic Converter", "O2 Sensors", "Turbocharger"],
    safetyWarnings: "Exhaust leaks before catalyst allow toxic fumes (CO) into cabin. Cracked manifolds common on some engines. Aftermarket headers may not pass emissions.",
    vehicleType: ["Gas", "Diesel", "Performance"],
    performanceImpact: "Stock cast iron manifolds create significant flow restrictions and unequal exhaust runner lengths, causing cylinder-to-cylinder scavenging inefficiency and 15-25 HP power loss compared to optimized designs. Restrictive manifolds increase exhaust gas reversion (backflow into cylinders), contaminating fresh intake charge and reducing volumetric efficiency by 5-8%. Equal-length tubular headers dramatically improve exhaust scavenging, where exiting exhaust pulses create vacuum helping pull exhaust from adjacent cylinders, boosting mid-range torque 10-15 lb-ft and top-end power 15-35 HP.",
    sportsCarVariations: "Performance headers from Kooks, American Racing Headers, or Stainless Works feature mandrel-bent 1.625\"-1.875\" diameter primaries (vs. 1.5\" stock) with equal-length runners promoting optimal scavenging at target RPM range. Long-tube headers maximize low-end torque, short-tube headers favor high-RPM power. Stepped headers use diameter increases along runner length to broaden powerband. Tri-Y designs merge pairs of cylinders before final collector for strong mid-range. Ceramic coatings (Jet-Hot, Tech Line) reduce under-hood temps by 300-500°F, protecting surrounding components and adding 2-5 HP by reducing heat soak. Racing headers use merge collectors with anti-reversion chambers and laser-cut flanges for perfect sealing. Turbocharged applications use thick-wall stainless manifolds or tubular headers capable of withstanding 1,800°F+ exhaust temps and 45+ PSI boost pressure."
  },

  "dpf filter": {
    name: "Diesel Particulate Filter (DPF)",
    category: "Exhaust & Emissions System",
    function: "Traps and burns diesel soot particulates to reduce emissions, required on modern diesel vehicles.",
    location: "In exhaust system after turbocharger, often integrated with catalytic converter.",
    howItWorks: "Ceramic or silicon carbide filter captures soot particles. Active regeneration: ECU injects extra fuel to raise exhaust temp to 1,100°F+, burning soot to ash. Passive regeneration: occurs during highway driving at high temps. Ash accumulates over time, requiring cleaning.",
    symptomsOfFailure: [
      "DPF warning light",
      "Frequent regeneration cycles",
      "Loss of power (clogged filter)",
      "Poor fuel economy",
      "Limp mode activation",
      "Excessive exhaust smoke"
    ],
    maintenanceInterval: "Should last 100,000-200,000 miles. May need cleaning at 80,000-120,000 miles. Short trips prevent regeneration, clogging filter faster.",
    averageCost: "$2,000-$4,000 replacement (Parts: $1,500-$3,000, Labor: $500-$1,000). Cleaning: $300-$600.",
    difficultyLevel: "Advanced",
    relatedParts: ["DEF System", "Turbocharger", "EGR Valve", "DPF Sensors"],
    safetyWarnings: "CRITICAL: Removing DPF illegal in most areas. Clogged DPF causes severe power loss. Regeneration creates extreme exhaust heat - park away from flammable materials. Use low-ash diesel oil to extend DPF life.",
    vehicleType: ["Diesel"],
    performanceImpact: "Diesel particulate filters create 8-15 PSI of exhaust backpressure when partially loaded, directly opposing turbocharger operation and reducing boost efficiency by 10-20%. This backpressure costs 20-40 horsepower and slows turbo spool response by 400-800 RPM compared to DPF-delete configurations. Regeneration cycles temporarily increase exhaust temps to 1,200°F+, consuming extra fuel (2-5% fuel economy penalty) and creating additional heat load affecting turbocharger longevity. Severely clogged DPFs can generate 25+ PSI backpressure, forcing ECU into limp mode with 50%+ power reduction to prevent engine damage.",
    sportsCarVariations: "Performance diesel applications often use DPF delete pipes combined with ECU tuning to eliminate all particulate filter restriction, unlocking 25-60 HP and 50-100 lb-ft torque while improving fuel economy 2-4 MPG and eliminating regeneration cycles. However, DPF deletion is illegal for street use in most jurisdictions and voids emissions compliance. Racing diesel trucks use high-flow DPF-back exhaust systems (5\"-6\" diameter vs. 3\"-4\" stock) from MBRP, Magnaflow, or Banks Power to minimize restriction downstream of mandatory emissions equipment. Aftermarket tuning from H&S Performance, EFI Live, or Bully Dog optimizes regeneration frequency and duration to reduce performance impact. Some competition diesels use cleanable metal DPF cores that can be serviced without replacement, though still restricted compared to delete configurations."
  },

  "egr cooler": {
    name: "EGR Cooler",
    category: "Exhaust & Emissions System",
    function: "Cools exhaust gases before recirculation to intake, reducing combustion temperatures and NOx emissions.",
    location: "Between exhaust manifold and EGR valve, uses engine coolant.",
    howItWorks: "Heat exchanger with exhaust flowing through tubes, coolant flowing around them. Reduces exhaust temp from 1,200°F+ to 300-400°F before entering intake. Cooler exhaust more effectively reduces combustion temps.",
    symptomsOfFailure: [
      "Coolant loss with no visible leak",
      "White smoke from exhaust",
      "Overheating engine",
      "Rough idle",
      "Check engine light (EGR codes)",
      "Coolant in exhaust (failed cooler)"
    ],
    maintenanceInterval: "Should last 100,000-150,000 miles. Common failure on some diesel engines. No regular maintenance.",
    averageCost: "$600-$1,500 (Parts: $300-$900, Labor: $300-$600)",
    difficultyLevel: "Advanced",
    relatedParts: ["EGR Valve", "Coolant", "Exhaust Manifold", "Intake Manifold"],
    safetyWarnings: "Failed EGR cooler dumps coolant into exhaust and cylinders, causing hydrolock risk. White smoke indicates coolant burning. Common failure on Ford 6.0L diesel and others.",
    vehicleType: ["Diesel"],
    performanceImpact: "EGR coolers reduce combustion chamber temperatures by introducing cooled inert exhaust gases, lowering peak cylinder pressures and reducing available oxygen for combustion, resulting in 5-15 HP power loss and slightly increased turbo lag. The recirculated exhaust displaces 10-20% of fresh intake charge at cruising loads, reducing volumetric efficiency and throttle response. On performance diesels, EGR flow also introduces soot and carbon deposits into intake manifold and intercooler, progressively restricting airflow over time and causing additional 3-8% power degradation before cleaning is required.",
    sportsCarVariations: "Performance diesel builds commonly delete EGR coolers entirely, blocking off EGR valve and cooler passages with aftermarket EGR delete kits from companies like Sinister Diesel, XDP, or Bulletproof Diesel. This eliminates recirculation inefficiency, restores full intake charge density, and prevents carbon buildup, typically adding 10-20 HP and improving throttle response. However, EGR deletion increases NOx emissions and is illegal for street use. Racing applications use EGR-delete with custom tuning to compensate. Upgraded EGR coolers from Bullet Proof Diesel or Mishimoto use larger tube cores and improved welds to handle increased exhaust temps from performance tuning while reducing failure risk. Some retain EGR for emissions compliance but use programmable tuning to minimize EGR flow rates during performance driving, balancing power and legality."
  },

  // ========== ELECTRICAL & CHARGING SYSTEM (6 parts) ==========
  "battery": {
    name: "12V Battery (Lead-Acid / AGM)",
    category: "Electrical & Charging System",
    function: "Stores electrical energy to start engine and power accessories when engine off.",
    location: "Engine bay, trunk, or under rear seat.",
    howItWorks: "Lead-acid chemistry: lead plates in sulfuric acid electrolyte. Discharging produces electricity. Charging reverses chemical reaction. AGM (Absorbed Glass Mat) uses glass fiber separator for better performance. Typical capacity: 40-80 amp-hours.",
    symptomsOfFailure: [
      "Slow engine cranking",
      "Clicking when turning key",
      "Electrical accessories weak/dim",
      "Battery warning light",
      "Sulfur smell (overcharging)",
      "Swollen battery case"
    ],
    maintenanceInterval: "Replace every 3-5 years. Test annually after 2 years. Keep terminals clean and tight.",
    averageCost: "$100-$300 (Economy: $80-$150, AGM: $150-$350)",
    difficultyLevel: "Beginner",
    relatedParts: ["Alternator", "Starter Motor", "Battery Cables", "Battery Terminals"],
    safetyWarnings: "Battery produces hydrogen gas - explosive. No sparks near battery. Always disconnect negative first. Wear eye protection. AGM batteries required for start-stop systems.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Weak batteries reduce starter motor cranking power, causing slow engine starts that stress starter and ring gear, potentially preventing engine from reaching self-sustaining RPM in cold weather. Low voltage during cranking (below 10.5V) triggers ECU to enter limited function mode, preventing fuel pump priming and coil charging. High-performance engines with aggressive camshafts require 25-35% more cranking power due to increased compression and valve overlap, making adequate battery capacity critical for reliable starts and preventing starter damage from extended cranking cycles.",
    sportsCarVariations: "Performance AGM batteries from Optima RedTop (800-1,000 CCA), Odyssey Extreme Series (850-1,200 CCA), or Braille Lithium (equivalent 1,500+ CCA) provide superior cold-cranking amps and deep-cycle capability for cars with high electrical loads or aggressive sound systems drawing 100+ amps. Lithium-ion batteries (Antigravity, Braille, Shorai) save 15-30 lbs versus lead-acid units, improving weight distribution and reducing polar moment of inertia. Dual-battery systems run primary for engine starting plus auxiliary for accessories, preventing dead battery from stereo/winch use. Competition cars use lightweight lithium batteries placed optimally for weight distribution. Relocated batteries (trunk-mount) improve front weight distribution by 2-3%, enhancing handling balance. High-output alternators (160-250 amps vs. 80-120 stock) support upgraded electrical systems."
  },

  "alternator": {
    name: "Alternator",
    category: "Electrical & Charging System",
    function: "Converts mechanical energy from engine into electrical energy to charge battery and power electrical systems.",
    location: "Engine-driven by serpentine belt.",
    howItWorks: "Spinning rotor creates rotating magnetic field. Stator windings cut by field generate AC current. Diode bridge rectifies AC to DC. Voltage regulator maintains ~14.2-14.7V output. Typical output: 80-200 amps depending on vehicle electrical loads.",
    symptomsOfFailure: [
      "Battery warning light",
      "Dim headlights",
      "Dead battery",
      "Grinding or whining noise",
      "Electrical accessories failing",
      "Burning smell from alternator"
    ],
    maintenanceInterval: "Should last 100,000-150,000 miles. No regular maintenance. Inspect belt tension regularly.",
    averageCost: "$400-$800 (Parts: $200-$500, Labor: $150-$300). Remanufactured: $150-$350.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Battery", "Serpentine Belt", "Voltage Regulator", "Belt Tensioner"],
    safetyWarnings: "Never disconnect battery while engine running - voltage spike damages electronics. Worn bearings cause noise. Belt-driven - ensure proper belt tension.",
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"],
    performanceImpact: "Alternators consume 3-8 horsepower continuously through belt drive, with power draw increasing proportionally to electrical load - high-output audio systems or auxiliary lights can rob 10-15 HP at full load. Undersized alternators struggle to maintain voltage above 13.5V under load, causing ECU to reduce ignition advance and fuel pump speed, costing 5-10 HP and creating drivability issues. Proper voltage regulation (14.2-14.7V) ensures coil saturation for strong spark, fuel pump maintaining 58+ PSI pressure, and injector drivers operating at peak efficiency for optimal combustion and power delivery.",
    sportsCarVariations: "High-output alternators from Powermaster, Mechman, or Nations provide 160-300 amps (vs. 80-120 stock) to support upgraded electrical systems including multiple fuel pumps, nitrous controllers, data acquisition, or 2,000+ watt audio systems. Racing alternators use 1-wire hookup eliminating voltage sensing wire for reliability. Lightweight racing alternators save 8-15 lbs versus stock units. Underdrive pulleys reduce alternator speed 20-30%, freeing 5-8 HP but requiring high-output alternator to compensate for reduced RPM. Some race cars eliminate alternators entirely, running lightweight lithium batteries for short-duration events, saving 15-25 lbs and 5-10 parasitic HP. High-efficiency alternators use improved diode packages and optimized stator windings reducing parasitic drag by 2-3 HP while increasing output."
  },

  "starter motor": {
    name: "Starter Motor",
    category: "Electrical & Charging System",
    function: "Electric motor that cranks engine to start combustion cycle.",
    location: "Mounted to engine block or transmission bellhousing.",
    howItWorks: "High-torque DC motor. Ignition switch energizes solenoid, engaging drive gear (Bendix) with flywheel ring gear. Motor spins flywheel/crankshaft until engine fires. Disengages when key released. Draws 100-400 amps during cranking.",
    symptomsOfFailure: [
      "Clicking noise when turning key (solenoid)",
      "Grinding noise during start",
      "Engine doesn't crank",
      "Slow cranking",
      "Starter stays engaged (grinding after start)",
      "Smoke from starter"
    ],
    maintenanceInterval: "Should last 100,000-200,000+ miles. No regular maintenance. Replace when failed.",
    averageCost: "$300-$600 (Parts: $150-$400, Labor: $150-$200). Remanufactured: $100-$250.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Battery", "Ignition Switch", "Flywheel", "Starter Solenoid"],
    safetyWarnings: "Ensure transmission in Park/Neutral before starting. Failed starter can cause no-start. Grinding indicates Bendix gear damage or flywheel teeth damage.",
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"],
    performanceImpact: "Starter motor cranking power directly determines whether high-compression performance engines (11:1 to 14:1 compression ratios) can achieve starting RPM (typically 150-250 RPM minimum). Weak starters struggle with aggressive camshafts creating high cylinder pressure during compression stroke, requiring 200-350 amps versus 150-200 for stock engines. Insufficient cranking speed prevents ECU from building oil pressure and triggering ignition system, while slow cranking allows cylinder pressure to bleed past rings reducing compression effectiveness. Racing engines with 12:1+ compression and tight piston-to-wall clearances demand high-torque starters delivering sustained 1.4-2.0 kilowatts output.",
    sportsCarVariations: "High-torque starters from Powermaster, Wosp, or Gear Reduction Starter provide 25-40% more cranking torque (1.4-2.2 kW vs. 1.0-1.4 kW stock) using planetary gear reduction for increased mechanical advantage while drawing 20-30% less current. Lightweight racing starters save 8-15 lbs versus stock units using aluminum housings and compact gear-reduction designs. Some performance starters use permanent magnet motors instead of field coils for higher efficiency and reduced weight. Competition engines with 13:1+ compression use high-torque mini-starters capable of 168-tooth ring gear engagement. Bump starters for race cars provide external power input for push-starting without battery drain. Gear-drive starters eliminate Bendix drive for improved reliability during extended cranking sessions on flooded engines."
  },

  "fuse box": {
    name: "Fuse Box / Fuse Panel",
    category: "Electrical & Charging System",
    function: "Houses fuses and relays to protect electrical circuits from overcurrent damage.",
    location: "Under hood and/or under dashboard.",
    howItWorks: "Fuses: thin wire designed to melt and break circuit if current exceeds rating. Blade fuses (ATO/ATC): 5-30A common. Maxi fuses: 30-100A. Relays: electromechanical switches controlling high-current circuits (headlights, fuel pump, cooling fans) with low-current signal.",
    symptomsOfFailure: [
      "Specific circuit not working",
      "Blown fuse (visual inspection)",
      "Intermittent electrical issues",
      "Multiple fuses blowing",
      "Relay clicking but circuit not working",
      "Melted fuse box (serious fault)"
    ],
    maintenanceInterval: "Replace fuses as needed. Inspect for corrosion. Never use wrong amperage fuse.",
    averageCost: "$5-$20 per fuse/relay. Fuse box replacement: $200-$800 if damaged.",
    difficultyLevel: "Beginner",
    relatedParts: ["Wiring Harness", "Relays", "Battery", "Body Control Module"],
    safetyWarnings: "NEVER use higher amperage fuse than specified - fire hazard. Repeatedly blown fuse indicates short circuit - diagnose before replacing. Always disconnect battery before working on fuse box.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Undersized fuses create voltage drop under high current draw, causing fuel pump voltage to sag below 12V and reducing flow rate by 10-15%, starving engine of fuel at high RPM and causing lean conditions. Corroded fuse contacts increase resistance, generating heat and power loss while limiting current delivery to critical systems like ignition coils or injectors. Proper fuse sizing (within 80% of rated capacity at peak load) ensures clean power delivery without restriction, maintaining consistent fuel pressure, ignition coil saturation, and ECU operation for optimal performance and preventing intermittent misfires during hard acceleration.",
    sportsCarVariations: "Performance fuse panels from Painless Performance, Ron Francis Wiring, or Blue Sea Systems use blade-style fuses with brass contacts and weather-sealed housings for improved reliability in harsh racing environments. High-capacity maxi-fuses (60-100A) support upgraded fuel pump circuits drawing 25-40 amps. Solid-state relays eliminate mechanical contacts for faster switching (under 1ms vs. 10-15ms) and infinite cycle life, ideal for nitrous solenoid control or two-step launch control activation. Custom fuse panels integrate circuit breakers for quick reset versus fuse replacement. Data-logging fuse boxes monitor individual circuit current draw, detecting failing components before catastrophic failure. Racing applications use weatherproof marine-grade fuse panels with tin-plated copper bus bars supporting 200+ amp total capacity for multiple high-draw accessories."
  },

  "wiring harness": {
    name: "Wiring Harness",
    category: "Electrical & Charging System",
    function: "Network of wires, connectors, and terminals distributing electrical power and signals throughout vehicle.",
    location: "Throughout entire vehicle.",
    howItWorks: "Insulated copper wires bundled together with protective sheathing. Connectors join harness segments. Color-coded wires identify circuits. CAN bus network allows modules to communicate. Main harness connects battery to fuse box, then branches to all systems.",
    symptomsOfFailure: [
      "Intermittent electrical problems",
      "Multiple warning lights",
      "Circuits not working",
      "Burning smell",
      "Corrosion on connectors",
      "Rodent damage to wires"
    ],
    maintenanceInterval: "Should last vehicle lifetime. Inspect for damage, corrosion, chafing. Dielectric grease on connectors prevents corrosion.",
    averageCost: "$200-$2,000+ depending on harness section (Main engine harness: $800-$2,000+, Individual circuits: $100-$500)",
    difficultyLevel: "Advanced",
    relatedParts: ["Fuse Box", "ECU/Computers", "Sensors", "All Electrical Components"],
    safetyWarnings: "Damaged wiring causes shorts, fires, or system failures. Rodent damage common. Never splice into airbag or ABS wiring. Corrosion causes intermittent faults.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Undersized wiring creates voltage drop under load - 18-gauge wire (common stock size) dropping 0.5-1.0V over 10-foot run at 15 amps reduces fuel pump voltage from 13.5V to 12.5V, cutting flow rate 8-12% and causing fuel starvation at high RPM. Corroded or loose connections add 0.1-0.5 ohm resistance per junction, multiplying across dozens of connections to create measurable power losses, slower sensor response times, and intermittent misfires. Proper wire sizing (14-gauge or larger for high-current circuits, twisted-pair CAN bus wiring for noise immunity) ensures clean, full-voltage power delivery maintaining ECU accuracy, coil saturation, and injector response for consistent performance.",
    sportsCarVariations: "Performance engine harnesses from Painless Performance, Ron Francis Wiring, or Haltech use 14-16 gauge TXL automotive wire (vs. 18-20 gauge stock) with PTFE or cross-linked polyethylene insulation rated 275°F+ for underhood reliability. Motorsport harnesses feature Deutsch DTM or Autosport connectors with gold-plated pins preventing corrosion and maintaining low resistance (under 0.001 ohm per connection). Standalone engine management systems use completely custom harnesses optimized for specific ECU pinouts eliminating unnecessary circuits. High-current circuits (fuel pumps, cooling fans) use 10-12 gauge wire with relay switching to minimize voltage drop. Weatherproof mil-spec harnesses use Raychem DR-25 heat-shrink and conformal coating for saltwater/dust resistance in off-road racing. Drag race cars run simplified harnesses eliminating all non-essential circuits, saving 15-25 lbs."
  },

  "body control module": {
    name: "Body Control Module (BCM)",
    category: "Electrical & Charging System",
    function: "Computer that controls and monitors body electrical systems: lights, locks, windows, wipers, HVAC, gauges.",
    location: "Under dashboard, behind kick panel, or in trunk.",
    howItWorks: "Microprocessor receives inputs from switches/sensors, executes programmed logic, outputs commands to relays/actuators. Communicates with other modules via CAN bus. Stores fault codes. Controls convenience features like auto-lock, delayed headlights, remote start.",
    symptomsOfFailure: [
      "Lights not working correctly",
      "Power windows/locks inoperative",
      "Gauges not working",
      "Warning lights staying on",
      "No response to switches",
      "Battery drain (BCM not sleeping)"
    ],
    maintenanceInterval: "Should last vehicle lifetime. No regular maintenance. Reprogram after battery disconnect on some vehicles.",
    averageCost: "$400-$1,200 (Parts: $250-$900, Labor: $150-$300). Programming: $100-$200.",
    difficultyLevel: "Advanced",
    relatedParts: ["Fuse Box", "Wiring Harness", "All Body Electrical Systems", "Vehicle Computer Network"],
    safetyWarnings: "BCM failure causes multiple electrical issues. Water damage common. Requires programming to vehicle VIN. Parasitic battery drain if module doesn't sleep.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "While primarily controlling comfort and convenience features, BCM manages critical functions affecting performance including cooling fan operation, interior lighting loads (parasitic draw), and gauge cluster data display. Malfunctioning BCM can prevent cooling fans from activating at proper temps, causing 15-30°F overheating and ECU timing retard costing 10-20 HP. Parasitic battery drain from BCM not entering sleep mode (common failure) discharges battery overnight, preventing reliable starts. BCM also controls daytime running lights and other electrical loads; failure can create 50-150 watt unnecessary draw reducing alternator headroom for performance accessories.",
    sportsCarVariations: "Racing applications often eliminate BCM entirely, replacing automated body functions with manual switches to reduce weight (3-5 lbs), eliminate failure points, and remove parasitic battery draw. Standalone race car harnesses use simple relay circuits for essential systems only (fuel pump, cooling fans, data logging). When BCM is retained for street/track cars, custom programming from companies like HP Tuners or EFI Live can modify fan activation temps (from 210°F to 195°F start point), disable daytime running lights, eliminate speed limiters, and adjust gauge cluster displays. Performance-oriented BCM tuning optimizes cooling fan duty cycles for track use, activating fans earlier and running at higher speeds to prevent heat soak. Some aftermarket BCM replacements integrate with standalone ECUs for coordinated system management."
  },

  // ========== BODY & EXTERIOR COMPONENTS (6 parts) ==========
  "windshield": {
    name: "Windshield (Front Glass)",
    category: "Body & Exterior Components",
    function: "Provides visibility, structural support, protects occupants from wind/debris, supports airbag deployment.",
    location: "Front of vehicle.",
    howItWorks: "Laminated safety glass: two layers of glass with plastic interlayer (PVB). Prevents shattering into sharp pieces. Often includes sensors (rain, light, camera), heating elements, tinting. Bonded to frame with urethane adhesive for structural integrity.",
    symptomsOfFailure: [
      "Cracks or chips",
      "Delamination (cloudy areas)",
      "Leaking water into cabin",
      "Wind noise",
      "Wipers not clearing properly",
      "Sensors not working"
    ],
    maintenanceInterval: "Replace if cracked (safety issue). Repair chips before they spread. Clean regularly. Should last vehicle lifetime.",
    averageCost: "$200-$600 (Economy: $150-$300, OEM with sensors: $400-$1,000+). Mobile service available.",
    difficultyLevel: "Advanced",
    relatedParts: ["Windshield Wipers", "Rain Sensor", "Washer Fluid", "ADAS Camera"],
    safetyWarnings: "Windshield provides 45%+ of cabin structure in rollover. Improper installation risks ejection. Cracks compromise structural integrity and airbag deployment. Many states require replacement for cracks in driver's view.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "While not directly affecting power output, windshield quality impacts aerodynamics and weight. A cracked or improperly installed windshield creates turbulence that increases drag coefficient by 0.02-0.05, costing 1-3% top speed and fuel economy at highway speeds. Aftermarket windshields may be 2-5 lbs heavier than OEM glass, raising overall vehicle weight. Optical distortion from poor-quality glass can impair high-speed vision and track driving precision.",
    sportsCarVariations: "Performance vehicles use thinner, lighter laminated glass with acoustic interlayers to reduce weight by 15-25% while maintaining safety standards (Gorilla Glass technology in Corvette C8 saves 3 lbs). Track-focused cars may delete heated windshields to save 5-8 lbs. Racing applications use polycarbonate windshields (Lexan) that are 50-60% lighter than glass but scratch easily. Some exotic cars feature UV-reflective coatings and enhanced tinting to reduce cabin heat soak during track sessions. Head-up display (HUD) integration requires specialized PVB interlayer for projection clarity."
  },

  "windshield wipers": {
    name: "Windshield Wipers & Blades",
    category: "Body & Exterior Components",
    function: "Clear rain, snow, and debris from windshield for visibility.",
    location: "Front windshield, driven by wiper motor.",
    howItWorks: "Wiper motor drives linkage moving wiper arms in sweeping motion. Rubber blade edge wipes glass. Washer pump sprays cleaning fluid. Variable speed control via switch. Rain sensors auto-activate wipers. Beam blades: frameless design. Traditional: metal frame with pivots.",
    symptomsOfFailure: [
      "Streaking or chattering",
      "Worn/cracked rubber blade",
      "Wipers not moving",
      "Slow wipers",
      "Wipers stuck in up position",
      "No washer fluid spray"
    ],
    maintenanceInterval: "Replace blades every 6-12 months. More often in hot/sunny climates. Wiper motor/linkage: 100,000+ miles.",
    averageCost: "$15-$50 per blade pair. Wiper motor: $100-$300 (Parts: $50-$150, Labor: $50-$150).",
    difficultyLevel: "Beginner",
    relatedParts: ["Wiper Motor", "Washer Fluid Reservoir", "Wiper Linkage", "Rain Sensor"],
    safetyWarnings: "Worn wipers reduce visibility dangerously in rain. Replace before rainy season. Frozen wipers can damage linkage. Clean windshield regularly to extend blade life.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Wiper aerodynamics affect high-speed stability and drag. Conventional wipers create lift and vibration above 100 mph, causing blade chatter and reducing visibility during track driving. Poor wiper design adds 0.005-0.01 to drag coefficient, costing 0.5-1 mph top speed. Lightweight beam-style blades reduce reciprocating mass, decreasing motor load and parasitic electrical draw by 5-10 watts, preserving battery power for performance systems.",
    sportsCarVariations: "Performance wipers feature low-profile beam designs with integrated spoilers (Bosch Aerotwin, Rain-X Latitude) that maintain blade contact at 120+ mph. Racing wipers use carbon fiber arms saving 30-40% weight vs. conventional frames. Some track cars delete wiper systems entirely to save 3-5 lbs and reduce drag. Water-repellent coatings (Rain-X, Aquapel) enable wiper-free driving in light rain, improving visibility and reducing drag at speed. Heated wiper blades prevent ice buildup during winter track days."
  },

  "side mirrors": {
    name: "Side Mirrors (Door Mirrors)",
    category: "Body & Exterior Components",
    function: "Provide rearward and side visibility to eliminate blind spots and aid lane changes.",
    location: "Attached to front doors.",
    howItWorks: "Convex glass mirror for wide view. Power adjustment: motors tilt mirror via switch. Heating element defogs/deices. Turn signal integrated in housing. Puddle lights illuminate ground. Blind spot indicators in glass. Auto-dimming reduces headlight glare. Power folding for parking.",
    symptomsOfFailure: [
      "Broken glass",
      "Cracked housing",
      "Adjustment not working",
      "Heating not working",
      "Turn signal not working",
      "Mirror won't fold",
      "Loose or vibrating mirror"
    ],
    maintenanceInterval: "Replace glass if cracked. Housing: as needed if damaged. Motors: 100,000+ miles. Clean and adjust regularly.",
    averageCost: "$100-$400 per mirror (Manual: $50-$150, Power with features: $200-$600)",
    difficultyLevel: "Beginner",
    relatedParts: ["Mirror Switch", "Wiring Harness", "Turn Signal", "Blind Spot Sensors"],
    safetyWarnings: "Properly adjusted mirrors critical for safe lane changes. Convex mirrors show objects closer than they appear. Broken mirror illegal in most jurisdictions.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Side mirror aerodynamics significantly impact drag and high-speed stability. Large conventional mirrors contribute 3-8% of total vehicle drag, costing 2-5 mph top speed and 0.5-1 mpg fuel economy. Mirror turbulence creates noise and buffeting above 80 mph, affecting driver focus during performance driving. Each mirror adds approximately 1-2 lbs to vehicle weight, concentrated at the outer edges where it increases rotational inertia during quick direction changes.",
    sportsCarVariations: "Performance cars use smaller, aerodynamically optimized mirrors with teardrop or blade shapes reducing drag by 20-40% vs. conventional mirrors (Corvette C8, Ferrari SF90). Some track-focused variants delete side mirrors entirely, using camera systems or interior-mounted racing mirrors to save 3-5 lbs and reduce drag (McLaren Senna Track Pack). Racing mirrors feature carbon fiber housings and minimal glass area. Electric folding mirrors can be folded at high speeds to reduce drag during top-speed runs. Heated, auto-dimming electrochromic glass is standard on performance models for track visibility."
  },

  "door handles": {
    name: "Door Handles (Exterior & Interior)",
    category: "Body & Exterior Components",
    function: "Allow entry/exit and door opening from inside/outside vehicle.",
    location: "Exterior on doors, interior door panels.",
    howItWorks: "Mechanical linkage or cable connects handle to door latch. Exterior: key cylinder for manual unlock. Keyless entry: capacitive sensor detects touch, unlocks via body control module. Power locks: actuator locks/unlocks latch. Interior: mechanical release for safety (even when locked).",
    symptomsOfFailure: [
      "Handle broken or loose",
      "Door won't open from outside",
      "Keyless entry not working",
      "Handle sticking",
      "Cable detached (door won't open)",
      "Frozen handle (winter)"
    ],
    maintenanceInterval: "Lubricate annually. Replace if broken. Should last 10+ years unless damaged.",
    averageCost: "$50-$300 per handle (Basic: $30-$100, Keyless: $150-$400)",
    difficultyLevel: "Intermediate",
    relatedParts: ["Door Latch", "Lock Actuator", "Keyless Entry Module", "Door Panel"],
    safetyWarnings: "Interior handle must always work (emergency exit). Frozen exterior handles common in winter - don't force. Broken exterior handle leaves vehicle accessible if unlocked.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Door handle design affects aerodynamics and weight distribution. Protruding handles create drag turbulence costing 0.01-0.02 Cd and 1-2 mph top speed. Heavy chrome handles add 0.5-1 lb per door (2-4 lbs total), contributing to overall vehicle mass. Keyless entry mechanisms add electrical load (2-5 watts continuous draw) for proximity sensing, which can drain battery over time if malfunctioning, affecting starting reliability during track events.",
    sportsCarVariations: "Performance vehicles use flush-mounted or pop-out door handles that sit flat against bodywork when not in use, reducing drag by 60-80% vs. conventional handles (Tesla Model S, Aston Martin). Carbon fiber or aluminum handles save 40-60% weight per handle. Track-spec cars may use racing door pins and leather pull straps, deleting heavy latch mechanisms entirely (saves 5-8 lbs per door). Some exotic cars feature electronic releases integrated into B-pillar or door surface. Lightweight motorsport latch mechanisms from Dzus or Aerocatch replace OEM hardware in race applications."
  },

  "window regulator": {
    name: "Power Window Regulator",
    category: "Body & Exterior Components",
    function: "Raises and lowers door glass via electric motor.",
    location: "Inside door, behind door panel.",
    howItWorks: "Electric motor drives regulator mechanism (cable or scissors-type) that moves window glass up/down in channels. Anti-pinch feature reverses direction if obstruction detected. Express up/down feature: single touch fully opens/closes.",
    symptomsOfFailure: [
      "Window won't move",
      "Slow window movement",
      "Window drops into door",
      "Grinding or clicking noise",
      "Window goes down but not up",
      "Off-track or crooked window"
    ],
    maintenanceInterval: "Lubricate tracks annually. Should last 100,000+ miles. Replacement needed when motor or cables fail.",
    averageCost: "$200-$500 per window (Parts: $100-$300, Labor: $100-$200)",
    difficultyLevel: "Intermediate",
    relatedParts: ["Window Motor", "Window Switch", "Door Panel", "Window Channels"],
    safetyWarnings: "Broken regulator can cause window to fall into door. Anti-pinch feature required by law - prevents injury. Don't force stuck window.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Window regulator weight and electrical draw affect performance minimally but contribute to overall vehicle mass. Four power regulators with motors add 8-15 lbs total vehicle weight vs. manual crank windows. Electric motors draw 3-5 amps (35-60 watts) during operation, creating brief load spikes on the electrical system. Heavier scissor-type regulators in larger doors reduce door slam feel and complicate door panel removal for weight reduction modifications.",
    sportsCarVariations: "Track-focused cars often delete rear window regulators and replace with fixed polycarbonate windows, saving 6-10 lbs. Full racing applications remove all power windows, installing fixed or sliding acrylic/polycarbonate panels saving 15-25 lbs total. Lightweight carbon fiber or aluminum door panels replace heavy steel frames. Some race cars use removable window nets instead of glass. Street/track cars may retain front power windows for street legality while deleting rears. Manual crank windows on vintage race cars eliminate motor weight and electrical complexity."
  },

  "door locks": {
    name: "Door Lock Actuators",
    category: "Body & Exterior Components",
    function: "Electronically lock and unlock doors via key fob, switch, or body control module.",
    location: "Inside door, connected to door latch.",
    howItWorks: "Electric motor or solenoid moves latch mechanism to locked/unlocked position. Body control module triggers actuators when receiving signal from key fob, door switch, or automatic lock feature (speed-sensitive, shift-to-park).",
    symptomsOfFailure: [
      "Door won't lock/unlock electrically",
      "Clicking or buzzing from door",
      "One door not locking with others",
      "Key fob not working on one door",
      "Intermittent locking",
      "Stuck in locked position"
    ],
    maintenanceInterval: "Should last 100,000-150,000 miles. No regular maintenance. Replace when failed.",
    averageCost: "$150-$400 per door (Parts: $50-$200, Labor: $100-$200)",
    difficultyLevel: "Intermediate",
    relatedParts: ["Door Latch", "Key Fob", "Body Control Module", "Door Wiring"],
    safetyWarnings: "Child safety locks prevent rear doors from opening from inside. Failed actuator may trap occupants - test interior manual release.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Power door lock systems add 4-8 lbs total vehicle weight including actuators, wiring, and control modules. Each actuator draws 2-4 amps during operation (24-48 watts), creating electrical load spikes. Parasitic draw from body control module monitoring lock status can be 10-30 milliamps, potentially draining battery during extended storage. Complex locking systems add failure points that can prevent door opening, causing delays during pit stops or emergency exits.",
    sportsCarVariations: "Race cars eliminate power lock actuators completely, using manual locking mechanisms or no locks at all to save 4-8 lbs. Lightweight aluminum or carbon fiber door latches replace heavy OEM steel components (Aerocatch, Dzus fasteners). Some track cars use NASCAR-style window nets as primary containment, deleting door locks entirely. Street-legal performance cars retain power locks but may delete rear door actuators to save weight. Keyless entry systems add 1-2 lbs but improve convenience for street/track dual-purpose vehicles. Racing safety latches ensure doors stay closed during high-G cornering."
  },

  // ========== INTERIOR & CONTROLS (6 parts) ==========
  "seats": {
    name: "Seats (Driver/Passenger)",
    category: "Interior & Controls",
    function: "Provide seating, comfort, support, and safety (airbags, belt anchors) for occupants.",
    location: "Cabin interior.",
    howItWorks: "Frame with padding, upholstery (cloth/leather), reclining mechanism. Power seats: motors adjust position (fore/aft, height, recline, lumbar). Heated seats: heating elements in cushion/back. Ventilated: fans blow air through perforated leather. Memory: stores positions. Side airbags integrated.",
    symptomsOfFailure: [
      "Seat won't adjust (power)",
      "Heating not working",
      "Torn upholstery",
      "Broken recline mechanism",
      "Squeaking or creaking",
      "Seat airbag light"
    ],
    maintenanceInterval: "Clean/condition leather regularly. Repair tears promptly. Motors: 100,000+ miles. Should last vehicle lifetime with care.",
    averageCost: "$200-$2,000+ per seat (Manual mechanism: $100-$400, Power motor: $200-$600, Complete seat: $500-$2,000+)",
    difficultyLevel: "Intermediate",
    relatedParts: ["Seat Belt", "Seat Heater", "Seat Motors", "Airbag Module"],
    safetyWarnings: "Seat must be securely bolted to floor. Side airbags deploy from seat - only use compatible seat covers. Don't modify seat structure - affects crash safety.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Seat weight dramatically affects overall vehicle mass and center of gravity. Factory power seats with heating/cooling weigh 60-90 lbs each vs. 20-35 lbs for fixed racing seats - a 40-55 lb savings per seat (80-110 lbs total for front seats). Heavier seats raise center of gravity by 0.5-1.5 inches, degrading handling response and increasing body roll during cornering. Power seat motors draw 15-30 amps (180-360 watts) during adjustment, creating electrical load spikes. Seat positioning affects weight distribution - sliding seats forward can improve front-end grip during track driving.",
    sportsCarVariations: "Racing seats from Recaro, Sparco, Bride, or Cobra weigh 12-25 lbs (vs. 60-90 lbs stock) and provide superior lateral support for high-G cornering. Fixed-back carbon fiber shells save maximum weight (10-15 lbs each). FIA-approved race seats include head restraints for safety at speed. Adjustable race seats use slider mechanisms instead of power motors, saving 15-20 lbs per seat. Five-point or six-point harness mounts integrate into seat structure. Some seats feature carbon fiber or kevlar shells for extreme weight reduction. Street/track compromises use Recaro SR series or Sparco SPX with manual adjustments."
  },

  "seat belts": {
    name: "Seat Belts (Safety Belts)",
    category: "Interior & Controls",
    function: "Restrain occupants during collision, preventing ejection and reducing injury.",
    location: "All seating positions.",
    howItWorks: "3-point belt: lap and shoulder strap. Retractor with locking mechanism. Pre-tensioner: pyrotechnic charge tightens belt in crash. Load limiter: allows controlled belt stretch to reduce chest injury. Buckle latch releases belt.",
    symptomsOfFailure: [
      "Belt won't retract",
      "Won't lock during sudden stop",
      "Frayed or cut webbing",
      "Buckle won't latch",
      "Seat belt light on",
      "Pre-tensioner deployed (after crash)"
    ],
    maintenanceInterval: "Inspect regularly for wear. Replace after any crash (pre-tensioner fires once). Should last vehicle lifetime if undamaged.",
    averageCost: "$150-$400 per belt assembly (Pre-tensioner replacement: $200-$500)",
    difficultyLevel: "Intermediate",
    relatedParts: ["Airbag System", "Seat Belt Buckle", "Retractor", "Anchor Points"],
    safetyWarnings: "CRITICAL: Seat belt is primary safety device. Never ride unbuckled. Replace after crash. Twisted or frayed belt won't protect properly. Pre-tensioner contains explosive charge.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Seat belt systems add 15-25 lbs total vehicle weight including retractors, pretensioners, and mounting hardware. While not directly affecting power, seat belt geometry influences driver positioning and control precision during aggressive driving. Poorly designed belts allow excessive body movement during cornering, reducing driver confidence and lap times by 0.5-2 seconds on technical circuits. Pretensioner pyrotechnic systems add 2-3 lbs per belt and require electrical connections that can fail, causing warning lights that distract during performance driving.",
    sportsCarVariations: "Racing harnesses (Schroth, Takata, Sparco, Sabelt) use 4-point, 5-point, or 6-point designs that secure driver firmly to seat for maximum control during high-G cornering. Racing belts are 3-4 inches wide (vs. 2 inches stock) for better load distribution. Lightweight harnesses save 5-10 lbs vs. stock 3-point belts. FIA 8853-2016 certification ensures crash safety. Harness bars or roll cages provide proper mounting angles. Street-legal harnesses from Schroth maintain OEM mounting points. Some racing applications use HANS device-compatible belts with submarine straps to prevent sliding under belt during impacts."
  },

  "airbag system": {
    name: "Airbag System (SRS)",
    category: "Interior & Controls",
    function: "Supplemental Restraint System - deploys airbags in collision to reduce occupant injury.",
    location: "Steering wheel, dashboard, seats, pillars, roof (curtain), knees.",
    howItWorks: "Crash sensors detect rapid deceleration. Airbag control module determines if/which airbags to deploy. Inflator ignites chemical propellant, inflating bag in 20-30 milliseconds. Front, side, curtain, knee airbags protect different impact scenarios. Deploys at 200+ mph.",
    symptomsOfFailure: [
      "Airbag warning light on",
      "Clock spring failure (steering wheel)",
      "Seat belt buckle sensor fault",
      "Crash sensor fault",
      "Previously deployed airbag",
      "Connector issues"
    ],
    maintenanceInterval: "No regular maintenance. Replace all deployed airbags and sensors after crash. System monitors itself - light indicates fault.",
    averageCost: "$1,000-$5,000+ after deployment (Steering wheel: $800-$1,500, Dash: $500-$1,200, Side/curtain: $400-$1,000 each, Sensors: $100-$400)",
    difficultyLevel: "Advanced",
    relatedParts: ["Crash Sensors", "Clock Spring", "Seat Belt Pretensioner", "Airbag Control Module"],
    safetyWarnings: "CRITICAL: Airbags contain explosive charges. Only qualified technicians. Disconnect battery and wait 15+ minutes before working near airbags. Deployed airbags must be professionally replaced. Never drive with airbag light on.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Complete airbag systems (front, side, curtain, knee) add 35-50 lbs to vehicle weight including modules, sensors, wiring, and inflators. Airbag control module and sensors require continuous electrical monitoring (5-15 watts parasitic draw), marginally affecting battery longevity. Steering wheel airbag adds 4-6 lbs of rotating mass to steering column, slightly increasing steering effort and reducing feedback. Knee airbags and side curtains in A/B/C-pillars raise center of gravity by 0.5-1 inch, marginally affecting handling dynamics.",
    sportsCarVariations: "Track-focused and racing vehicles often delete airbag systems entirely to save 35-50 lbs and eliminate failure points, replacing with racing seats, harnesses, HANS devices, and roll cages for superior crash protection. Fire suppression systems replace airbags in dedicated race cars. Street-legal track cars retain driver airbag only (required for homologation) while deleting passenger and side airbags. Lightweight racing steering wheels eliminate airbag module, saving 4-6 lbs and improving steering feel. Some manufacturers (Porsche GT3 RS) retain full airbag systems even in track-focused variants for street legality and safety ratings."
  },

  "infotainment system": {
    name: "Infotainment System / Head Unit",
    category: "Interior & Controls",
    function: "Central control for audio, navigation, phone, vehicle settings, climate, and connectivity.",
    location: "Center dashboard.",
    howItWorks: "Touchscreen or physical controls. Processes audio from various sources (radio, streaming, USB, Bluetooth). GPS navigation with real-time traffic. Smartphone integration (Apple CarPlay, Android Auto). Climate control interface. Backup camera display. Voice commands.",
    symptomsOfFailure: [
      "Screen not responding",
      "No audio output",
      "System frozen or slow",
      "Bluetooth not connecting",
      "GPS not working",
      "Display goes blank"
    ],
    maintenanceInterval: "Software updates as available. Should last vehicle lifetime. Replace if failed.",
    averageCost: "$400-$2,000+ (Aftermarket: $200-$1,000, OEM replacement: $800-$3,000+)",
    difficultyLevel: "Intermediate",
    relatedParts: ["Speakers", "Amplifier", "Backup Camera", "GPS Antenna", "Steering Wheel Controls"],
    safetyWarnings: "Don't modify while driving. Ensure backup camera and safety features work after replacement. Some features (climate, vehicle settings) may be integrated - verify compatibility.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Infotainment systems weigh 5-15 lbs including display, amplifiers, and speakers (premium systems with large screens/multiple amps can exceed 25 lbs). Audio systems draw 30-150 watts continuous power (250-500+ watts for premium systems), representing 3-5% of alternator capacity that could otherwise support performance accessories. Heavy touchscreens and amplifiers mounted high in dashboard raise center of gravity by 0.25-0.5 inches. System processing can lag during rapid inputs, causing driver distraction during performance driving. Android Auto/CarPlay connectivity requires active smartphone, adding battery drain during track sessions.",
    sportsCarVariations: "Stripped race cars delete entire infotainment system to save 15-30 lbs, retaining only essential instrumentation and data logging. Lightweight aftermarket head units (Alpine, Kenwood, Pioneer) save 3-8 lbs vs. factory systems. Track-focused builds replace infotainment with dedicated race displays from AiM, Stack, or MoTeC showing performance data (lap times, G-forces, temperatures). Weight-conscious builds delete rear speakers and subwoofers (save 10-20 lbs). Some enthusiasts retain minimal systems for street legality while bypassing heavy amplifiers. Carbon fiber speaker enclosures and lightweight speakers from Focal or Hertz reduce audio system weight."
  },

  "instrument cluster": {
    name: "Instrument Cluster (Gauge Cluster / Dash)",
    category: "Interior & Controls",
    function: "Displays vehicle speed, RPM, fuel level, temperature, warning lights, and trip information to driver.",
    location: "Behind steering wheel.",
    howItWorks: "Analog gauges: mechanical or stepper motor-driven needles. Digital: LCD/TFT screen. Receives data from vehicle computer via CAN bus. Warning lights illuminate for system faults. Driver information center shows trip, fuel economy, maintenance reminders. Reconfigurable displays in modern vehicles.",
    symptomsOfFailure: [
      "Gauges not working",
      "Speedometer stuck or erratic",
      "Warning lights stay on",
      "Display flickering or dim",
      "Odometer not recording",
      "Backlight not working"
    ],
    maintenanceInterval: "No regular maintenance. Should last vehicle lifetime. Replace if failed.",
    averageCost: "$300-$1,500 (Parts: $200-$1,000, Labor/programming: $100-$500)",
    difficultyLevel: "Intermediate",
    relatedParts: ["Vehicle Speed Sensor", "Engine Control Module", "Body Control Module", "Wiring Harness"],
    safetyWarnings: "Non-functional speedometer illegal. Warning lights critical for safety - investigate immediately. Odometer tampering illegal. Replacement requires programming to match VIN/mileage.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Instrument clusters weigh 2-6 lbs (digital TFT displays heavier than analog gauges). Modern digital clusters draw 15-40 watts continuous power for backlit displays and processing, creating minor electrical load. Cluster refresh rate affects data accuracy during rapid acceleration - slow refresh (10 Hz) shows delayed RPM/speed vs. fast refresh (60+ Hz) enabling split-second shift precision. Inaccurate speedometers affect gear selection and braking points on track. Analog gauge needle inertia causes lag at high RPM rates, making precise rev-matching difficult.",
    sportsCarVariations: "Aftermarket digital dashes from AiM MXG, Stack ST8100, or MoTeC C125 provide high-refresh-rate (60-100 Hz) displays with configurable layouts showing critical performance data: lateral/longitudinal G-forces, brake/throttle position, coolant/oil temps, boost pressure, lap times. Lightweight clusters save 2-4 lbs vs. heavy OEM units. Shift lights and progressive RPM indicators enable perfect shift timing for maximum acceleration. Data logging integration tracks every lap for analysis. Some racing clusters weigh under 1 lb (carbon fiber housing). Analog gauge delete kits save additional weight by removing unused gauges. GPS-based speedometers provide 0.1 mph accuracy vs. ±3 mph OEM tolerance."
  },

  "steering wheel": {
    name: "Steering Wheel & Controls",
    category: "Interior & Controls",
    function: "Provides steering input to vehicle and houses controls for cruise, audio, phone, and driver assistance.",
    location: "Driver position, connected to steering column.",
    howItWorks: "Padded wheel with grip surface. Airbag module in center. Multi-function switches on spokes control audio, cruise control, phone, voice commands, driver information display, ADAS features. Heating element in rim (optional). Paddles for transmission shifts (performance/sporty models).",
    symptomsOfFailure: [
      "Airbag warning light (clock spring)",
      "Controls not working",
      "Horn not working",
      "Vibration through wheel",
      "Off-center when driving straight",
      "Cruise control not engaging"
    ],
    maintenanceInterval: "No regular maintenance. Clean regularly. Replace wheel if damaged or airbag deployed.",
    averageCost: "$200-$800 (Basic: $100-$300, With controls/heated: $300-$1,000+). Clock spring: $150-$400.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Airbag Module", "Clock Spring", "Steering Column", "Cruise Control Module"],
    safetyWarnings: "Airbag in wheel - only qualified service. Disconnect battery before removal. Clock spring maintains electrical connection while steering - failure disables horn, airbag, controls.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Steering wheel weight affects steering response and driver control. OEM wheels with airbag, leather wrapping, and electronics weigh 4-8 lbs vs. 1-3 lbs for racing wheels - a 3-5 lb reduction in rotating mass improves steering feedback and precision. Large diameter wheels (15-16 inches OEM) require more effort to turn vs. smaller racing wheels (12-13 inches), affecting driver fatigue during extended track sessions. Thick padding and electronics reduce tactile feedback, making it harder to sense tire grip limits. Multifunction controls draw 5-15 watts and add complexity that can fail during aggressive driving.",
    sportsCarVariations: "Racing steering wheels from MOMO, Sparco, OMP, or Nardi feature 12-13 inch diameter (vs. 14-16 inches stock) for quicker steering response and reduced effort. Lightweight wheels use aluminum or carbon fiber spokes with suede/alcantara grips, weighing 1-3 lbs vs. 5-8 lbs stock. D-shaped or flat-bottom designs provide better thigh clearance for quick entry/exit. Quick-release hubs from NRG or Sparco enable rapid wheel removal for safety harness access. Paddle shifters integrate into carbon fiber paddles with tactile feedback. Some racing wheels incorporate built-in display for gear/RPM indication. Street-legal performance wheels maintain airbag while reducing diameter and weight."
  },

  // ========== SENSORS & ADAS SAFETY SYSTEMS (8 parts) ==========
  "abs sensors": {
    name: "ABS Wheel Speed Sensors",
    category: "Sensors & ADAS Safety Systems",
    function: "Monitor wheel rotation speed to prevent lock-up during braking (ABS), enable traction/stability control.",
    location: "At each wheel hub, near brake rotor or in wheel bearing.",
    howItWorks: "Magnetic or Hall-effect sensor reads tone ring/reluctor wheel teeth as wheel rotates. Generates AC signal proportional to wheel speed. ABS module compares all wheel speeds. If one wheel slowing faster (locking), ABS pulses brake pressure to that wheel.",
    symptomsOfFailure: [
      "ABS warning light",
      "Traction control light",
      "Speedometer not working",
      "ABS not functioning",
      "Stability control disabled",
      "Fault codes for specific wheel"
    ],
    maintenanceInterval: "Clean sensors if contaminated with metal shavings. Replace if failed. Should last 100,000+ miles.",
    averageCost: "$100-$300 per sensor (Parts: $30-$150, Labor: $70-$150)",
    difficultyLevel: "Beginner",
    relatedParts: ["ABS Module", "Wheel Hub", "Brake System", "Traction Control"],
    safetyWarnings: "ABS prevents loss of steering during hard braking. Failed sensor disables ABS and traction/stability control - reduced safety. Clean wheel speed sensor rings during brake service.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "ABS wheel speed sensors enable critical performance systems beyond basic ABS. Traction control uses wheel speed data to detect and prevent wheelspin, improving 0-60 times by 0.3-0.8 seconds on high-power RWD cars. Stability control relies on wheel speed differential to detect and correct oversteer/understeer, preventing loss of control during aggressive cornering. Failed sensors disable these systems, making high-power cars nearly undrivable in wet conditions and compromising lap times by 2-5 seconds on technical tracks.",
    sportsCarVariations: "Performance ABS systems from Bosch Motorsport or Continental use high-frequency sensors sampling at 100+ Hz (vs. 50 Hz stock) for more precise wheel speed monitoring and faster ABS response times. Racing ABS allows threshold braking with minimal intervention, maximizing stopping power while maintaining steering control. Some track systems allow adjustable ABS sensitivity for different track conditions. Competition vehicles may delete ABS entirely to save 15-25 lbs (pump, module, wiring), relying on driver skill for threshold braking. Rally and circuit racing retain ABS for consistency and safety."
  },

  "parking sensors": {
    name: "Parking Sensors (Ultrasonic Sensors)",
    category: "Sensors & ADAS Safety Systems",
    function: "Detect obstacles near vehicle during parking, alerting driver with beeps or visual display.",
    location: "Front and/or rear bumpers.",
    howItWorks: "Ultrasonic transducers emit high-frequency sound waves (40kHz). Measures time for echo to return from obstacles. Module calculates distance. Beeping frequency increases as obstacle approaches. Display shows object location and distance.",
    symptomsOfFailure: [
      "No beeping when reversing",
      "Constant beeping",
      "One sensor not working",
      "False alerts",
      "Damaged sensor in bumper",
      "Fault message"
    ],
    maintenanceInterval: "Clean sensors regularly. Should last vehicle lifetime. Replace if damaged.",
    averageCost: "$100-$400 per sensor (Parts: $30-$150, Labor: $70-$250). Module: $200-$600.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Backup Camera", "Parking Assist Module", "Bumper", "Reverse Lights"],
    safetyWarnings: "Don't rely solely on sensors - check mirrors and blind spots. Sensors have blind spots (narrow objects, low obstacles). Ice/dirt buildup causes false alerts.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Parking sensor systems add 2-4 lbs total weight including sensors, wiring, and control module. Ultrasonic sensors draw 5-15 watts when active, creating minor electrical load. Constant false alerts during spirited driving (sensors detecting road debris, curbs during cornering) create distraction reducing driver focus. Sensors in front bumper can be damaged during track use over curbing or from road debris at high speeds, triggering warning chimes that distract from performance driving.",
    sportsCarVariations: "Track-focused and racing vehicles delete parking sensors entirely to save 2-4 lbs and eliminate distracting alerts during aggressive driving. Removal also allows installation of front splitters and aggressive aerodynamic components without sensor interference. Street/track cars may retain rear sensors for daily drivability while deleting front sensors. Some performance builds relocate sensors to less vulnerable positions or install protective covers. Lightweight aftermarket sensor kits use smaller transducers saving 30-50% weight. Race cars rely on spotter communication and driver awareness rather than electronic parking aids."
  },

  "backup camera": {
    name: "Backup Camera (Rearview Camera)",
    category: "Sensors & ADAS Safety Systems",
    function: "Provides rearward video view when reversing, preventing backup collisions.",
    location: "Rear of vehicle (tailgate, bumper, or license plate).",
    howItWorks: "CMOS camera activates when transmission in reverse. Sends video to infotainment display. Wide-angle lens (120-180°). Often includes dynamic guidelines showing projected path. Night vision via infrared or low-light sensor. Washer jets keep lens clean.",
    symptomsOfFailure: [
      "No image when reversing",
      "Blurry or dark image",
      "Guidelines misaligned",
      "Image frozen",
      "Cracked lens",
      "Dirty lens"
    ],
    maintenanceInterval: "Clean lens regularly. Should last vehicle lifetime. Replace if damaged.",
    averageCost: "$150-$500 (Parts: $50-$250, Labor: $100-$250)",
    difficultyLevel: "Intermediate",
    relatedParts: ["Infotainment System", "Reverse Lights", "Wiring Harness", "Tailgate/Bumper"],
    safetyWarnings: "Required on all new vehicles (US). Don't rely solely on camera - check blind spots. Camera has limited field of view. Clean regularly for best visibility.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Backup camera systems add 1-3 lbs including camera, wiring, and integration hardware. Cameras draw 2-8 watts continuous power when active. Display lag (100-300ms typical) and low resolution (480p on many systems) make precise high-speed maneuvering difficult. Camera lenses accumulate dirt, water, and mud during track use, obscuring visibility when backing into paddock spaces. Wide-angle lens distortion makes distance judgment challenging, affecting pit lane navigation and garage positioning during competition.",
    sportsCarVariations: "High-resolution backup cameras (720p-1080p) from aftermarket brands like Brandmotion or Echomaster provide clearer imagery with minimal lag (<50ms) for precise maneuvering. Some racing applications delete backup cameras to save weight and reduce complexity, relying on spotter assistance for reversing. Track-focused builds may retain cameras but add lens protection or automatic washer systems to maintain visibility after track sessions. 360-degree camera systems provide comprehensive visibility for tight paddock navigation. Competition vehicles sometimes use rear-facing cameras for race documentation rather than driving aid."
  },

  "blind spot monitor": {
    name: "Blind Spot Monitoring (BSM) System",
    category: "Sensors & ADAS Safety Systems",
    function: "Warns driver of vehicles in blind spots during lane changes.",
    location: "Radar sensors in rear bumper or side mirrors.",
    howItWorks: "Radar or camera sensors monitor blind spot zones. When vehicle detected, warning indicator lights in side mirror. If turn signal activated with vehicle in blind spot, visual/audible alert intensifies. Rear cross-traffic alert uses same sensors for backing up.",
    symptomsOfFailure: [
      "BSM warning light on",
      "Indicators not lighting",
      "False alerts",
      "No alerts",
      "System disabled message",
      "Dirty or misaligned sensors"
    ],
    maintenanceInterval: "Keep sensors clean. Calibration after bumper work. Should last vehicle lifetime.",
    averageCost: "$300-$800 per sensor (Parts: $200-$500, Labor/calibration: $100-$300)",
    difficultyLevel: "Advanced",
    relatedParts: ["Side Mirrors", "Radar Sensors", "Body Control Module", "Turn Signals"],
    safetyWarnings: "BSM is driver aid, not replacement for checking mirrors and blind spots. System may not detect motorcycles or fast-approaching vehicles. Dirty sensors reduce effectiveness.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Blind spot monitoring adds 3-6 lbs total including radar sensors, wiring, control module, and mirror indicators. System draws 8-20 watts continuous power. False alerts during track driving (detecting track boundaries, passing cars in adjacent lanes during multi-class racing) create visual distraction in mirrors reducing driver focus. Radar interference can occur when multiple BSM-equipped cars run close together. System automatically disables above certain speeds (typically 120-140 mph) when most needed for awareness of closing competitors.",
    sportsCarVariations: "Track and racing vehicles typically delete blind spot monitoring to save 3-6 lbs and eliminate distractions - drivers rely on mirrors, head checks, and spotter communication for awareness. Professional racing uses radio spotters for blind spot coverage, providing more reliable and context-aware information than electronic systems. Some street/track cars retain BSM for daily driving convenience while accepting the weight penalty. High-end systems integrate with track telemetry, logging passing events for post-session analysis. Competition regulations often prohibit BSM in wheel-to-wheel racing to ensure driver skill development."
  },

  "lane departure warning": {
    name: "Lane Departure Warning (LDW) / Lane Keep Assist (LKA)",
    category: "Sensors & ADAS Safety Systems",
    function: "Warns driver or provides steering input to prevent unintentional lane departure.",
    location: "Camera behind windshield (often shared with other ADAS).",
    howItWorks: "Forward camera detects lane markings. If vehicle crosses line without turn signal, system warns (LDW: visual/audible/haptic) or provides gentle steering correction (LKA). Active above ~40 mph. Some systems tighten seat belt as warning.",
    symptomsOfFailure: [
      "LDW/LKA unavailable message",
      "No warnings when crossing lanes",
      "Excessive warnings",
      "Camera obstructed alert",
      "System disabled",
      "Incorrect lane detection"
    ],
    maintenanceInterval: "Keep windshield clean in camera area. Calibration after windshield replacement. No regular maintenance.",
    averageCost: "$400-$1,200 (Camera: $200-$600, Calibration: $200-$600). Shared with other ADAS.",
    difficultyLevel: "Advanced",
    relatedParts: ["Forward Camera", "ADAS Module", "Steering System", "Windshield"],
    safetyWarnings: "LKA is driver aid - keep hands on wheel. System requires visible lane markings. Snow/rain reduces effectiveness. Windshield replacement requires professional calibration.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Lane keep assist systems add 2-5 lbs including camera, module, and wiring. Camera draws 5-15 watts continuous power. LKA intervention during spirited driving (crossing lanes during passing, track-out on canyon roads) creates unwanted steering input that fights driver control, reducing confidence and precision. System delay (200-500ms recognition to intervention) makes corrections feel abrupt and unpredictable. Camera position behind windshield is vulnerable to sun glare and dirt, causing system faults that trigger warning chimes during performance driving.",
    sportsCarVariations: "Performance and track-focused vehicles typically disable or delete lane keep assist systems entirely to eliminate interference with driver control - the system interprets aggressive cornering and late apexing as unintended lane departure. Racing applications remove LKA cameras to save 2-5 lbs and reduce electrical complexity. Track mode settings on modern performance cars (Corvette, Mustang, BMW M) automatically disable LKA to prevent steering intervention. Some systems allow driver calibration of intervention aggressiveness, but most enthusiasts prefer complete deactivation. Professional racing prohibits LKA and similar driver aids to emphasize driver skill."
  },

  "adaptive cruise control": {
    name: "Adaptive Cruise Control (ACC) / Radar Cruise",
    category: "Sensors & ADAS Safety Systems",
    function: "Maintains set speed and automatically adjusts to maintain safe following distance from vehicle ahead.",
    location: "Radar sensor in front grille or bumper.",
    howItWorks: "Forward radar detects vehicles ahead, measures distance and relative speed. ACC module controls throttle and brakes to maintain set following distance (time gap). Slows for traffic, accelerates when clear. Some versions work down to stop-and-go (0 mph). Often paired with forward collision warning.",
    symptomsOfFailure: [
      "ACC unavailable message",
      "Won't maintain following distance",
      "Radar blocked warning",
      "System braking unexpectedly",
      "Not detecting vehicles",
      "Calibration needed"
    ],
    maintenanceInterval: "Keep radar area clean and unobstructed. Calibration after front-end collision/repair. No regular maintenance.",
    averageCost: "$600-$1,500 (Radar sensor: $400-$1,000, Calibration: $200-$500)",
    difficultyLevel: "Advanced",
    relatedParts: ["Forward Radar", "Cruise Control Stalk", "ADAS Module", "Brake System"],
    safetyWarnings: "ACC is driver aid - stay alert and ready to brake. Reduced effectiveness in heavy rain/snow. Radar can't detect stationary objects at highway speeds (some systems). Calibration critical after sensor replacement.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Adaptive cruise control adds 4-8 lbs including radar sensor, module, wiring, and integration hardware. System draws 10-25 watts continuous power. ACC throttle control is conservative and delayed compared to skilled driver inputs, reducing acceleration efficiency on highway merges and passes. Automatic braking during ACC operation activates brake lights unnecessarily, creating confusion for following traffic during spirited driving. System cannot anticipate corner entry or racing lines, making it unusable for track driving and interfering with manual cruise control on performance road drives.",
    sportsCarVariations: "Track and racing vehicles universally delete adaptive cruise control to save 4-8 lbs and eliminate unnecessary complexity - cruise control has no application in competition driving. Performance-oriented street cars retain ACC for highway convenience but include dedicated disable modes. Some advanced ACC systems (Porsche, BMW M) feature sport modes with more aggressive following distances and throttle response, though still inferior to manual control for performance driving. Racing regulations prohibit automated driver aids including ACC. Weight-conscious builds remove ACC radar and modules, sometimes installing blank grille panels to maintain aerodynamics."
  },

  "forward collision warning": {
    name: "Forward Collision Warning (FCW) / Automatic Emergency Braking (AEB)",
    category: "Sensors & ADAS Safety Systems",
    function: "Warns of imminent collision and automatically applies brakes to prevent or mitigate crash.",
    location: "Camera and/or radar in front of vehicle.",
    howItWorks: "Camera and radar detect vehicles, pedestrians, cyclists ahead. Calculates collision risk based on closing speed and distance. FCW: visual/audible alert if collision imminent. AEB: if driver doesn't respond, automatically applies brakes. Pedestrian detection often included.",
    symptomsOfFailure: [
      "FCW/AEB unavailable",
      "False alerts",
      "No warning before near-collision",
      "Unexpected braking",
      "Sensor obstructed message",
      "System fault"
    ],
    maintenanceInterval: "Keep sensors clean. Calibration after windshield/bumper repair. No regular maintenance.",
    averageCost: "$600-$1,800 (Camera/radar: $400-$1,200, Calibration: $200-$600)",
    difficultyLevel: "Advanced",
    relatedParts: ["Forward Camera", "Forward Radar", "Brake System", "ADAS Module"],
    safetyWarnings: "AEB is last-resort backup - driver always responsible. System may not prevent all collisions. Reduced effectiveness in poor weather. Sensor cleaning critical for function.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Forward collision warning and AEB systems add 5-10 lbs including cameras, radar, module, and wiring. System draws 15-30 watts continuous power. AEB false positives during track driving (detecting track boundaries, apex curbing, or cars on adjacent track sections) cause unexpected emergency braking at 60-120 mph, creating dangerous situations and destroying lap times. System calibration is conservative, triggering warnings and interventions 50-100 feet before skilled drivers would brake. Camera/radar occlusion from track dust or bug accumulation causes system faults and warning chimes during sessions.",
    sportsCarVariations: "Track and racing vehicles disable or delete AEB systems completely - emergency braking intervention during competition is extremely dangerous and counterproductive. Most performance cars include track modes that deactivate AEB (Corvette Z06, GT500, BMW M models). Full deletion saves 5-10 lbs and removes potential failure points. Professional racing prohibits automated braking systems by regulation. Some street/track compromises retain AEB for daily safety while ensuring complete deactivation on track. Competition-spec ECU tuning often includes AEB disable parameters. Weight reduction builds remove cameras and radar modules, sometimes requiring bumper modifications."
  },

  "tire pressure monitoring": {
    name: "Tire Pressure Monitoring System (TPMS)",
    category: "Sensors & ADAS Safety Systems",
    function: "Monitors and displays individual tire pressures, alerts driver to underinflation.",
    location: "Wireless sensors in each tire or integrated with ABS system.",
    howItWorks: "Direct TPMS: battery-powered sensors in each tire transmit pressure/temperature to receiver. Indirect TPMS: uses ABS wheel speed sensors to detect rolling radius differences (underinflated tire rotates faster). Warning light if pressure drops 25% below recommended.",
    symptomsOfFailure: [
      "TPMS warning light flashing",
      "Inaccurate pressure readings",
      "Sensor battery dead",
      "Sensor damaged during tire service",
      "System not reading all tires",
      "Fault after tire rotation"
    ],
    maintenanceInterval: "Direct: sensor batteries last 5-10 years. Replace sensors with batteries. Relearn after tire rotation/replacement. Indirect: no maintenance.",
    averageCost: "See TPMS Sensors under Tires & Wheels System",
    difficultyLevel: "Intermediate",
    relatedParts: ["TPMS Sensors", "Tires", "Valve Stems", "Receiver Module"],
    safetyWarnings: "Required by law on vehicles 2008+. Underinflated tires cause blowouts and poor fuel economy. Don't ignore warning. Proper tire pressure critical for safety and tire life.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Direct TPMS adds 1-3 lbs total weight (sensors, receiver module, wiring). Each sensor weighs 1-1.5 oz and creates slight wheel imbalance if not properly installed. Sensor batteries draw minimal power but valve stem sensors can leak air slowly, causing gradual pressure loss that reduces grip and increases lap times by 0.5-1.5 seconds. TPMS warnings triggered by track-specific pressure adjustments (lowering cold pressure for optimal hot pressure) create distraction during sessions. Sensor failure or low battery triggers persistent warning lights that cannot be cleared without sensor replacement.",
    sportsCarVariations: "Racing applications often use indirect TPMS (via ABS sensors) to eliminate sensor weight and failure points, or delete TPMS entirely when regulations permit. Track-focused builds may retain TPMS for safety monitoring but recalibrate warning thresholds for competition pressures (30-45 PSI hot vs. 32-35 PSI street). Lightweight aluminum or carbon fiber valve stems with integrated TPMS save 20-40% weight vs. standard sensors. Professional racing uses pit crew manual pressure monitoring with digital gauges rather than automated TPMS. Some systems allow pressure monitoring via data logging for post-session analysis of tire temperature and pressure evolution."
  },

  // ========== DIAGNOSTICS & VEHICLE ELECTRONICS (8 parts) ==========
  "obd-ii port": {
    name: "OBD-II Diagnostic Port",
    category: "Diagnostics & Vehicle Electronics",
    function: "Standard 16-pin connector providing access to vehicle diagnostic data, emissions status, and fault codes.",
    location: "Under dashboard on driver's side, usually near steering column or center console.",
    howItWorks: "Mandated on all 1996+ vehicles. Connects to vehicle's Controller Area Network (CAN bus). Provides real-time data streams (RPM, speed, coolant temp, O2 sensors, fuel trim) and Diagnostic Trouble Codes (DTCs). Scan tools read/clear codes, freeze frame data, monitor readiness status for emissions testing.",
    symptomsOfFailure: [
      "Physical damage to port pins",
      "Blown fuse preventing communication",
      "Cannot connect scan tool",
      "Intermittent connection",
      "Check Engine Light won't clear",
      "Failed emissions test due to port issue"
    ],
    maintenanceInterval: "No scheduled maintenance. Inspect if connection issues occur.",
    averageCost: "$50-$150 (Port connector: $20-$50, Diagnostic: $30-$100)",
    difficultyLevel: "Beginner",
    relatedParts: ["ECU", "CAN Bus System", "Scan Tool", "Fuse Box"],
    safetyWarnings: "Never force connectors. Ensure ignition off when connecting/disconnecting scan tools to prevent electrical damage. Some aftermarket devices may void warranty.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "OBD-II port itself weighs negligible amount (<0.5 lbs with connector and wiring). Port access enables performance tuning and diagnostics critical for extracting maximum power. Real-time data logging through OBD-II (via apps like Torque Pro or Harry's Lap Timer) provides insight into air/fuel ratios, ignition timing, boost pressure, and knock events for optimizing tune. Port can support aftermarket performance monitors displaying 0-60 times, quarter-mile, horsepower estimates, and G-forces, enabling drivers to quantify performance improvements from modifications.",
    sportsCarVariations: "Performance enthusiasts use OBD-II for ECU tuning with tools from Cobb Accessport, HP Tuners, EFI Live, or Hondata FlashPro - unlocking 15-50+ horsepower through optimized timing, fuel, and boost maps. Data loggers from AiM, RaceCapture, or Solo DL connect via OBD-II to record every parameter for track analysis. Some racing applications relocate OBD-II port to more accessible positions for quick pit diagnostics. Bluetooth OBD-II adapters enable wireless data streaming to smartphones/tablets. Professional tuners use OBD-II for wide-band O2 sensor integration and custom tuning. Competition vehicles may delete OBD-II entirely when regulations permit, using standalone ECU programming interfaces instead."
  },

  "ecu": {
    name: "Engine Control Unit (ECU / PCM)",
    category: "Diagnostics & Vehicle Electronics",
    function: "Main computer controlling engine operation, fuel injection, ignition timing, emissions, and performance parameters.",
    location: "Engine bay, under dashboard, or near firewall. Often in weatherproof enclosure.",
    howItWorks: "Receives inputs from dozens of sensors (MAF, O2, coolant temp, crank/cam position, throttle position, knock sensors). Processes data in real-time using lookup tables and algorithms. Outputs control signals to injectors, ignition coils, variable valve timing, throttle body, fuel pump. Monitors emissions, sets DTCs, adapts to driving conditions. Modern ECUs have 100+ MHz processors with 1-4 MB memory.",
    symptomsOfFailure: [
      "Check Engine Light on",
      "Engine won't start or stalls",
      "Poor fuel economy",
      "Hesitation or rough idle",
      "Transmission shifting problems",
      "Failed emissions test",
      "Limp mode (reduced power)"
    ],
    maintenanceInterval: "Lifetime component unless failure. Software updates available at dealer. Reprogram after major repairs.",
    averageCost: "$400-$2,500 (New ECU: $300-$2,000, Programming: $100-$500. Reflash/tune: $400-$1,500)",
    difficultyLevel: "Advanced",
    relatedParts: ["All Engine Sensors", "Fuel Injectors", "Ignition Coils", "TCM", "OBD-II Port"],
    safetyWarnings: "ECU failures can cause sudden power loss. Always use proper anti-static procedures when handling. Aftermarket ECU tuning may void warranty and increase emissions. ECU replacement requires VIN programming and theft deterrent relearn.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "ECU calibration is THE most powerful performance modification available, unlocking 10-30% more power through optimized fuel, timing, and boost maps with zero hardware changes. Conservative factory tuning leaves 15-50+ horsepower on the table to meet emissions, fuel economy, and reliability targets across all conditions. Aftermarket tunes advance timing 2-8 degrees, richen fuel mixture at WOT, increase boost pressure 3-8 PSI (turbo cars), raise rev limiters 500-1,500 RPM, sharpen throttle response, and optimize transmission shift points. Flash tunes cost $400-800 and deliver best power-per-dollar of any modification.",
    sportsCarVariations: "Aftermarket ECU tunes from Cobb (Accessport), APR, Unitronic, Burger Motorsport, or Dinan add 30-100+ HP on turbocharged cars. Stage 1 tunes (no hardware) add 50-80 HP on many turbo 4-cylinders. Piggyback tuners like JB4 or RaceChip intercept sensor signals for real-time tuning without ECU flash. Standalone ECUs (Haltech, MoTeC, AEM Infinity, ECUMaster) replace factory ECUs for unlimited tuning capability in race applications, supporting programmable boost control, traction control, launch control, and flex fuel. Professional tuners use dyno tuning and data logging to optimize every parameter. Some racing ECUs weigh 40-60% less than OEM units while offering superior processing power and I/O flexibility."
  },

  "tcm": {
    name: "Transmission Control Module (TCM)",
    category: "Diagnostics & Vehicle Electronics",
    function: "Computer controlling automatic transmission shifting, torque converter lockup, and transmission protection strategies.",
    location: "Inside transmission, under vehicle near transmission, or in engine bay.",
    howItWorks: "Monitors transmission fluid temperature, turbine speed, vehicle speed, throttle position, and engine load. Commands shift solenoids to engage clutches/bands for gear changes. Controls line pressure for smooth shifts. Implements adaptive learning to adjust shift points based on driving style. Communicates with ECU for torque reduction during shifts.",
    symptomsOfFailure: [
      "Transmission stuck in gear",
      "No shifting or erratic shifts",
      "Check Engine Light / Transmission warning",
      "Limp mode (3rd gear only)",
      "Harsh or delayed shifts",
      "Transmission overheating",
      "No reverse or forward gears"
    ],
    maintenanceInterval: "Lifetime component unless failure. May need reprogramming after transmission rebuild or software update.",
    averageCost: "$500-$1,800 (New TCM: $400-$1,500, Programming: $100-$300)",
    difficultyLevel: "Advanced",
    relatedParts: ["Transmission", "Shift Solenoids", "Speed Sensors", "ECU"],
    safetyWarnings: "TCM failure can cause sudden loss of drive or reverse. May strand vehicle. Never ignore transmission warning lights. Some TCMs integrated with valve body - very expensive.",
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"],
    performanceImpact: "TCM tuning dramatically improves acceleration by optimizing shift points, shift firmness, and torque converter lockup. Factory TCMs shift conservatively at low RPM for smoothness and fuel economy, sacrificing 0.3-0.8 seconds in 0-60 times. Performance TCM tunes raise shift points by 500-1,500 RPM, keeping engine in optimal powerband, increase line pressure for 50-70% firmer/faster shifts (reducing shift time from 0.8s to 0.3s), and lock torque converter earlier to eliminate slippage losses. Improved shifts can reduce quarter-mile times by 0.2-0.5 seconds and improve track lap times through better power delivery.",
    sportsCarVariations: "Transmission tunes from HPTuners, EFI Live, or Dodgeoffroad.com transform automatic transmissions for performance. Custom TCM calibrations eliminate torque reduction during upshifts, enabling full-throttle power-on shifts. Competition TCMs use pressure ramping algorithms for clutch-to-clutch shifts in under 150ms. Some racing applications delete TCM adaptive learning to maintain consistent shift behavior. Dual-clutch transmissions benefit most from TCM tuning - reducing shift times from 200ms to 80ms. Manual transmission controllers in sequential race gearboxes use CAN bus integration for precise shift timing. Racing transmissions often use standalone shift controllers (Motec, Haltech) with customizable shift maps based on RPM, throttle position, and vehicle speed."
  },

  "bcm": {
    name: "Body Control Module (BCM)",
    category: "Diagnostics & Vehicle Electronics",
    function: "Centralized computer managing electrical accessories, lighting, locks, windows, wipers, and comfort features.",
    location: "Under dashboard, behind kick panel, or in fuse box area.",
    howItWorks: "Interfaces with door modules, instrument cluster, HVAC controls, and other control modules via CAN bus. Controls interior/exterior lighting, power windows, door locks, remote keyless entry, horn, wipers, seat heaters. Monitors switches and sends commands to relays/motors. Manages power distribution to reduce wiring complexity.",
    symptomsOfFailure: [
      "Power windows not working",
      "Door locks malfunction",
      "Interior lights stay on or won't turn on",
      "Remote key fob not working",
      "Gauges not working correctly",
      "Battery drain from parasitic draw",
      "Wipers not functioning",
      "Multiple electrical issues simultaneously"
    ],
    maintenanceInterval: "Lifetime component unless failure. May need reprogram after battery replacement or electrical work.",
    averageCost: "$300-$1,200 (New BCM: $250-$1,000, Programming: $50-$200)",
    difficultyLevel: "Advanced",
    relatedParts: ["Fuse Box", "Door Lock Actuators", "Window Motors", "Instrument Cluster"],
    safetyWarnings: "BCM controls safety-critical lighting. Always diagnose properly before replacement - many 'BCM failures' are actually corroded connectors or bad grounds. BCM must be programmed with VIN and vehicle configuration.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "While primarily controlling comfort and convenience features, BCM manages critical functions affecting performance including cooling fan operation, interior lighting loads (parasitic draw), and gauge cluster data display. Malfunctioning BCM can prevent cooling fans from activating at proper temps, causing 15-30°F overheating and ECU timing retard costing 10-20 HP. Parasitic battery drain from BCM not entering sleep mode (common failure) discharges battery overnight, preventing reliable starts. BCM also controls daytime running lights and other electrical loads; failure can create 50-150 watt unnecessary draw reducing alternator headroom for performance accessories.",
    sportsCarVariations: "Racing applications often eliminate BCM entirely, replacing automated body functions with manual switches to reduce weight (3-5 lbs), eliminate failure points, and remove parasitic battery draw. Standalone race car harnesses use simple relay circuits for essential systems only (fuel pump, cooling fans, data logging). When BCM is retained for street/track cars, custom programming from companies like HP Tuners or EFI Live can modify fan activation temps (from 210°F to 195°F start point), disable daytime running lights, eliminate speed limiters, and adjust gauge cluster displays. Performance-oriented BCM tuning optimizes cooling fan duty cycles for track use, activating fans earlier and running at higher speeds to prevent heat soak. Some aftermarket BCM replacements integrate with standalone ECUs for coordinated system management."
  },

  "abs-ecm": {
    name: "ABS Electronic Control Module",
    category: "Diagnostics & Vehicle Electronics",
    function: "Electronic control unit for Anti-lock Braking System, traction control, and stability control.",
    location: "Near master cylinder/ABS pump assembly in engine bay or under vehicle.",
    howItWorks: "Monitors wheel speed sensors at each wheel. During hard braking, if wheel speed sensor detects wheel locking (rotating slower than others), ABS module commands hydraulic control unit to pulse brake pressure 15-20 times per second. Prevents wheel lockup, maintains steering control, reduces stopping distance on most surfaces. Also controls traction control (prevents wheel spin) and stability control (prevents oversteer/understeer).",
    symptomsOfFailure: [
      "ABS warning light on",
      "Traction control light on",
      "Stability control disabled",
      "Brakes lock up during hard braking",
      "Pulsing brake pedal when not braking",
      "Reduced braking performance",
      "Module clicking/buzzing noise"
    ],
    maintenanceInterval: "Lifetime component unless failure. Brake fluid replacement every 2-3 years helps prevent internal corrosion.",
    averageCost: "$500-$2,500 (Remanufactured module: $300-$1,800, New: $800-$2,500, Programming: included)",
    difficultyLevel: "Advanced",
    relatedParts: ["ABS Pump", "Wheel Speed Sensors", "Brake System", "Stability Control"],
    safetyWarnings: "ABS failure reduces crash avoidance capability. Module contains high-pressure brake fluid - proper bleeding required after replacement. Corrosion from water intrusion is common failure mode - keep connections clean and sealed.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Modern ABS systems significantly improve braking performance and lap times compared to non-ABS systems by preventing wheel lockup and maintaining steering control during threshold braking. Professional drivers can brake 5-15% later into corners with ABS than without, shaving 0.5-2 seconds per lap on technical circuits. ABS allows maximum brake pressure while maintaining tire grip, essential for heavy braking from 150+ mph. However, poorly calibrated ABS can pulse too aggressively, increasing stopping distances by 5-10 feet vs. perfect threshold braking. ABS module weight (15-25 lbs) is offset by performance benefits.",
    sportsCarVariations: "High-performance ABS systems from Bosch Motorsport, Continental, or Brembo feature adjustable intervention thresholds, allowing drivers to tune ABS aggressiveness for different track conditions and tire compounds. Racing ABS modules pulse 15-20 times per second (vs. 10-12 stock) with finer pressure modulation for smoother threshold braking. Some systems integrate with brake-by-wire for optimized front/rear bias. Track-focused cars may delete ABS entirely to save 15-25 lbs when class regulations prohibit it or when driver skill allows consistent threshold braking. Rally and endurance racing universally retain ABS for reliability and consistency. Some aftermarket ABS delete kits include proportioning valves for manual brake bias tuning."
  },

  "digital-dashboard-module": {
    name: "Digital Dashboard Module",
    category: "Diagnostics & Vehicle Electronics",
    function: "Display panel showing speed, RPM, fuel level, coolant temperature, warning lights, and trip information.",
    location: "Behind steering wheel in driver's gauge pod.",
    howItWorks: "Receives data from BCM, ECU, TCM, and other modules via CAN bus. Analog gauges use stepper motors driven by control board. Digital/LCD clusters use microprocessor to display graphics. Indicates vehicle speed (from ABS module), engine RPM (from ECU), fuel level (from fuel sender), temperature (from ECU), plus warning/indicator lights. Stores odometer, trip meters, service reminders.",
    symptomsOfFailure: [
      "Gauges not working or erratic",
      "Warning lights all on or all off",
      "Odometer blank or incorrect",
      "Dim or flickering display",
      "Intermittent gauge operation",
      "Stuck needle",
      "LCD screen failure",
      "No response to ignition"
    ],
    maintenanceInterval: "Lifetime component unless failure. No scheduled maintenance.",
    averageCost: "$300-$1,500 (Remanufactured: $250-$800, New OEM: $500-$1,500, Programming: $50-$200)",
    difficultyLevel: "Intermediate",
    relatedParts: ["BCM", "ECU", "Speed Sensors", "Fuel Sender"],
    safetyWarnings: "Non-functioning speedometer is illegal in most jurisdictions. Odometer fraud is federal crime - ensure mileage transfer during replacement. Many clusters require programming/VIN matching. Some have security lockouts preventing DIY replacement.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Digital instrument clusters with high refresh rates (60+ Hz) provide more accurate real-time data for performance driving, enabling precise shift timing and speed monitoring. Slow-refresh analog clusters (10-15 Hz) show delayed RPM readings, causing mistimed shifts that cost 0.1-0.3 seconds per shift. Inaccurate speedometers (±3 mph typical OEM tolerance) affect corner entry speeds and braking points on track. Lightweight digital clusters save 2-4 lbs vs. heavy analog units. Customizable digital displays allow drivers to prioritize critical performance data (boost, oil pressure, coolant temp) while hiding unnecessary information.",
    sportsCarVariations: "Aftermarket digital dashes from AiM (MXG, MXS), Stack (ST8100, ST8200), MoTeC (C125, C127), or RacePak provide 60-100 Hz refresh rates with fully customizable displays showing performance-critical data: G-forces, sector times, delta to best lap, brake/throttle position overlay, gear position, oil/coolant temps, boost pressure. These systems integrate with data loggers for comprehensive telemetry analysis. Lightweight carbon fiber housings reduce weight to under 2 lbs. Shift light systems with progressive RPM indicators optimize shift timing. GPS-based speedometers provide 0.1 mph accuracy vs. ±3 mph OEM tolerance. Some racing dashes include integrated video recording triggered by GPS location or brake pressure for incident analysis."
  },

  "scan tool": {
    name: "OBD-II Scan Tool / Code Reader",
    category: "Diagnostics & Vehicle Electronics",
    function: "Diagnostic tool for reading fault codes, viewing live data, and performing system tests via OBD-II port.",
    location: "Portable tool - not installed in vehicle. Connects to OBD-II diagnostic port.",
    howItWorks: "Communicates with vehicle ECU and other control modules via OBD-II protocols (ISO 9141, ISO 14230, ISO 15765 CAN). Basic code readers show Diagnostic Trouble Codes (DTCs) and freeze frame data. Advanced scan tools display live sensor data streams, perform bi-directional controls (activate components), run system tests, program modules, perform key programming and calibrations. Bluetooth/Wi-Fi models connect to smartphone apps.",
    symptomsOfFailure: [
      "Tool won't power on",
      "Cannot connect to vehicle",
      "Incomplete data reading",
      "Software crashes",
      "Outdated vehicle coverage",
      "Battery died (portable units)",
      "Cracked screen or buttons"
    ],
    maintenanceInterval: "Keep software updated for new vehicle coverage. Charge battery regularly on portable units.",
    averageCost: "$20-$5,000+ (Basic code reader: $20-$100, Mid-range: $100-$500, Professional: $500-$5,000+, Dealer-level: $5,000+)",
    difficultyLevel: "Beginner",
    relatedParts: ["OBD-II Port", "ECU", "All Control Modules"],
    safetyWarnings: "Scan tool is diagnostic aid only - does not replace proper diagnosis. Clearing codes without fixing problem can mask safety issues. Some bi-directional controls (like fuel pump activation) can be dangerous if misused. Always follow manufacturer procedures.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "Advanced scan tools enable performance diagnosis, tuning verification, and real-time data monitoring crucial for extracting maximum power. Professional-grade tools read enhanced PIDs showing air/fuel ratios, ignition timing, boost pressure, knock counts, and fuel trim - data essential for diagnosing power loss and validating aftermarket tunes. Data logging through scan tools captures every parameter during pulls, enabling tuners to identify detonation, lean conditions, or timing issues preventing peak power. Bi-directional controls allow activation of components for testing (fuel pump prime, cooling fans) to diagnose performance-robbing failures.",
    sportsCarVariations: "Professional tuning scan tools from HP Tuners MPVI3, EFI Live AutoCal, or Cobb Accessport V3 not only diagnose but also flash custom ECU/TCM calibrations adding 30-100+ HP. Advanced tools like VAGCOM/VCDS (VW/Audi) or Forscan (Ford) enable coding changes: increased boost limits, launch control activation, exhaust flap control, and gauge cluster customization. Racing-focused tools integrate with standalone ECUs (Haltech, MoTeC) for comprehensive engine management. Data loggers from AiM or RaceCapture combine OBD-II data with GPS, accelerometers, and video for complete track analysis. Bluetooth OBD-II adapters enable wireless data streaming to tablets running Track Addict or Harry's Lap Timer for real-time performance monitoring."
  },

  "can bus system": {
    name: "Controller Area Network (CAN Bus)",
    category: "Diagnostics & Vehicle Electronics",
    function: "High-speed communication network connecting all vehicle electronic control modules, enabling data sharing and coordination.",
    location: "Wiring harness throughout vehicle - twisted pair wires connecting all modules.",
    howItWorks: "Serial communication protocol allowing multiple controllers to communicate without host computer. Operates at 500 kbps (high-speed CAN) or 125 kbps (low-speed CAN). Uses two wires: CAN-High and CAN-Low with differential signaling for noise immunity. Each module can broadcast messages that other modules subscribe to. Example: ECU broadcasts RPM, which TCM, instrument cluster, and ABS module all use. 120-ohm terminating resistors at each end of bus prevent signal reflections.",
    symptomsOfFailure: [
      "Multiple warning lights on simultaneously",
      "Complete electrical system failure",
      "Check Engine Light on",
      "Communication lost with modules",
      "Intermittent gauge or accessory operation",
      "No-start condition",
      "OBD-II scanner cannot communicate",
      "U-codes (network communication codes)"
    ],
    maintenanceInterval: "No scheduled maintenance. Diagnose if communication faults occur.",
    averageCost: "$100-$1,500+ (Diagnosis: $100-$300, Wiring repair: $200-$1,500+ depending on location)",
    difficultyLevel: "Advanced",
    relatedParts: ["All Control Modules", "OBD-II Port", "Wiring Harness"],
    safetyWarnings: "CAN bus failure can disable critical safety systems simultaneously. Aftermarket accessories tapping into CAN bus (remote starts, tracking devices) can cause network faults. Water intrusion in connectors is common failure point. Requires specialized diagnostic equipment and knowledge.",
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"],
    performanceImpact: "CAN bus network enables high-speed communication between all vehicle control modules, critical for coordinated performance systems. ECU broadcasts engine data (RPM, load, coolant temp) that TCM uses for shift optimization, ABS module uses for traction control, and gauge cluster displays. Network speeds of 500 kbps allow modules to share data 500,000 times per second, enabling real-time adjustments. CAN bus failures cause communication errors that disable traction control, automatic transmission shifting, stability control, and dashboard displays - rendering vehicle undrivable or stuck in limp mode with 50% power reduction.",
    sportsCarVariations: "Performance builds tap into CAN bus for data logging, aftermarket gauge integration, and custom control systems. Data loggers from AiM, RaceCapture, or RacePak intercept CAN messages for comprehensive telemetry without adding sensors. Standalone ECUs in racing applications often delete factory CAN bus entirely, using simplified wiring harnesses with point-to-point connections to reduce weight (5-10 lbs) and eliminate network failure points. When retained, CAN bus allows aftermarket accessories like boost controllers, electronic differential controllers, and programmable dashboards to integrate seamlessly. Some racing ECUs (MoTeC, Haltech) output CAN bus data for pit lane telemetry systems enabling real-time monitoring. Professional tuners use CAN sniffers to reverse-engineer OEM protocols for custom tuning and gauge integration."
  }

};

// ========== PERFORMANCE METRICS GUIDE ==========
export interface PerformanceMetric {
  name: string;
  description: string;
  whatItMeans: string;
  typicalValues: string;
  whyItMatters: string;
  example: string;
}

export const performanceMetrics: Record<string, PerformanceMetric> = {
  "horsepower": {
    name: "Horsepower (HP / BHP)",
    description: "Measurement of engine power output, specifically the rate at which work is done.",
    whatItMeans: "One horsepower equals 746 watts. It measures how much power the engine produces at a specific RPM. Peak horsepower typically occurs at high RPM (5,000-8,000+ RPM).",
    typicalValues: "Economy cars: 100-150 HP | Mid-size sedans: 150-250 HP | Sports cars: 300-500+ HP | Supercars: 600-1,000+ HP | Hypercars: 1,000-1,500+ HP",
    whyItMatters: "Horsepower determines top speed and high-RPM acceleration. More horsepower generally means higher top speed and better passing power at highway speeds. However, horsepower alone doesn't tell the full story - torque, weight, and gearing matter too.",
    example: "A Porsche 911 Turbo with 640 HP can accelerate from 60-120 mph quickly and reach 200+ mph top speed. But a heavier SUV with the same horsepower will be slower due to weight."
  },
  
  "torque": {
    name: "Torque (lb-ft / Nm)",
    description: "Rotational force produced by the engine, measured in pound-feet (lb-ft) or Newton-meters (Nm).",
    whatItMeans: "Torque is the 'twisting' force that gets you moving from a stop and pulls you forward during acceleration. Peak torque usually occurs at lower RPM than peak horsepower (2,000-5,000 RPM).",
    typicalValues: "Economy cars: 100-150 lb-ft | Mid-size sedans: 150-250 lb-ft | Sports cars: 300-400 lb-ft | Muscle cars: 400-500+ lb-ft | Diesel trucks: 400-1,000+ lb-ft | EVs: 200-1,000+ lb-ft (instant)",
    whyItMatters: "Torque determines low-end punch and acceleration feel. High torque at low RPM means strong acceleration from stoplights and better towing capacity. EVs produce maximum torque instantly from 0 RPM, giving them incredible launches.",
    example: "A Dodge Challenger Hellcat with 650 lb-ft of torque delivers tire-shredding acceleration from a standstill. A Tesla Model S Plaid with 1,020 lb-ft of instant electric torque hits 60 mph in 1.99 seconds."
  },
  
  "powerband": {
    name: "Powerband",
    description: "The RPM range where an engine produces usable power efficiently.",
    whatItMeans: "Powerband shows the engine's character. Narrow powerband (like turbocharged engines): strong power in specific RPM range. Wide powerband (like naturally aspirated): smooth, progressive power delivery across wide RPM range.",
    typicalValues: "Turbo 4-cylinder: 2,500-6,000 RPM | V8 muscle car: 3,000-6,500 RPM | High-rev sports car: 4,000-9,000+ RPM | Diesel: 1,500-4,500 RPM | EV: 0-15,000+ RPM (instant, flat torque curve)",
    whyItMatters: "Affects drivability and driving experience. Wide powerband = easier to drive fast, less shifting needed. Narrow powerband = must keep engine 'on the boil' with frequent shifting. High-revving engines reward skilled drivers who can maximize RPM.",
    example: "Honda S2000: 8,900 RPM redline with powerband from 6,000-8,900 RPM - must shift frequently. Corvette LS3: makes torque from 2,000 RPM - easy to drive fast in any gear."
  },
  
  "zero-to-sixty": {
    name: "0-60 MPH Acceleration",
    description: "Time to accelerate from standstill to 60 mph, the most common performance benchmark.",
    whatItMeans: "Measures straight-line acceleration combining horsepower, torque, weight, traction, and drivetrain efficiency. Influenced by launch control, tire grip, and weight distribution.",
    typicalValues: "Economy car: 8-12 seconds | Sporty sedan: 5-7 seconds | Sports car: 3-5 seconds | Supercar: 2.5-3.5 seconds | Hypercar: Under 2.5 seconds | Top EVs: Under 2 seconds",
    whyItMatters: "Quick benchmark for overall performance. However, doesn't show handling, braking, or real-world driving dynamics. Also doesn't account for quarter-mile trap speed or 60-120 mph pulls.",
    example: "Mazda MX-5 Miata: 5.7 seconds (slow on paper but handles amazingly). Dodge Demon 170: 1.66 seconds (fastest production car 0-60). Tesla Model S Plaid: 1.99 seconds (EV instant torque advantage)."
  },
  
  "quarter-mile": {
    name: "Quarter-Mile (1/4 Mile) Time & Trap Speed",
    description: "Time to cover 1,320 feet (402 meters) from standstill, plus speed at finish line (trap speed).",
    whatItMeans: "Better than 0-60 for measuring sustained acceleration and power. Trap speed indicates power level more accurately than time. High trap speed with slower time = poor launch. Fast time with lower trap speed = great launch but less power.",
    typicalValues: "Economy car: 15-17 sec @ 85-95 mph | Sport sedan: 12-14 sec @ 105-115 mph | Sports car: 10-12 sec @ 120-130 mph | Supercar: 9-10 sec @ 140-150 mph | Top fuel dragster: 3.6 sec @ 330+ mph",
    whyItMatters: "Shows mid-range power and acceleration sustainability. Trap speed reveals true power level. Used in drag racing to classify vehicles. Better real-world performance indicator than 0-60.",
    example: "BMW M3: 11.1 sec @ 127 mph. Porsche 911 Turbo S: 10.1 sec @ 140 mph (both have similar 0-60, but Porsche's higher trap speed shows more power)."
  },
  
  "top-speed": {
    name: "Top Speed & Aerodynamic Drag",
    description: "Maximum sustained velocity, limited by power, gearing, and aerodynamic drag.",
    whatItMeans: "Top speed occurs when engine power equals aerodynamic drag and rolling resistance. Overcoming drag requires exponentially more power as speed increases. Doubling speed requires 8x more power.",
    typicalValues: "Economy car: 110-130 mph | Sedan: 130-150 mph | Sports car: 150-180 mph | Supercar: 200-220 mph | Hypercar: 220-260+ mph | Speed record cars: 270-300+ mph (Bugatti Chiron: 304 mph)",
    whyItMatters: "Bragging rights, mostly. Real-world usability limited. More important: aerodynamics affect fuel economy and high-speed stability. Better aero = less drag at all speeds, improving efficiency and performance.",
    example: "Bugatti Chiron: 1,500 HP reaches 261 mph (electronically limited, 304 mph derestricted). Tesla Model S Plaid: 1,020 HP reaches 200 mph. Despite more power, Chiron's superior aero and gearing enable higher top speed."
  },
  
  "power-to-weight": {
    name: "Power-to-Weight Ratio",
    description: "Horsepower divided by vehicle weight (HP per ton or HP per pound), key performance indicator.",
    whatItMeans: "More important than absolute horsepower. Lighter car with less power can outperform heavier car with more power. Formula: HP ÷ weight in pounds × 1000 = HP per 1000 lbs. Or: HP ÷ weight in tons.",
    typicalValues: "Economy car: 50-80 HP/ton | Sport sedan: 100-150 HP/ton | Sports car: 150-250 HP/ton | Supercar: 250-400 HP/ton | Formula 1: 700-900 HP/ton | MotoGP bike: 1,000+ HP/ton",
    whyItMatters: "Best predictor of acceleration performance. Lightweight sports cars can match or beat heavier supercars. This is why motorcycles accelerate so violently. Also affects handling, braking, and fuel economy.",
    example: "Lotus Elise: 190 HP, 2,000 lbs = 95 HP per 1,000 lbs (feels fast). Dodge Challenger Hellcat: 717 HP, 4,500 lbs = 159 HP per 1,000 lbs (feels faster). Ariel Atom: 320 HP, 1,300 lbs = 246 HP per 1,000 lbs (terrifyingly fast)."
  },
  
  "forced-induction": {
    name: "Forced Induction: Turbocharger vs. Supercharger",
    description: "Methods of compressing intake air to force more oxygen into engine for increased power.",
    whatItMeans: "Naturally aspirated: relies on atmospheric pressure. Turbo: exhaust-driven compressor (free power but has lag). Supercharger: belt-driven compressor (instant power but parasitic drag). Twin-turbo/Twin-scroll: reduced lag. Sequential turbo: small turbo for low RPM, large for high RPM.",
    typicalValues: "Turbo boost: 6-25+ PSI | Supercharger boost: 6-15 PSI | Twin-turbo sports car: 15-20 PSI | Hypercar: 20-30+ PSI | Diesel truck turbo: 15-40 PSI",
    whyItMatters: "Allows smaller engines to make big power (2.0L turbo = 4.0L NA power). Turbo lag affects drivability. Superchargers provide instant response. Modern twin-scroll and electric turbos minimize lag. Boost pressure indicates power potential.",
    example: "Ford Mustang EcoBoost: 2.3L turbo makes 310 HP (135 HP/liter). Dodge Challenger: 6.2L supercharged makes 807 HP (130 HP/liter). Both achieve similar specific output via different forced induction methods."
  },
  
  "launch-control": {
    name: "Launch Control & Traction Systems",
    description: "Electronic systems optimizing acceleration from standstill by managing wheelspin and power delivery.",
    whatItMeans: "Launch control: holds engine at optimal RPM, manages clutch/torque converter slip, modulates power to prevent wheelspin. Activates via specific sequence (brake+gas, button, mode select). Uses traction control, throttle control, and transmission programming for perfect launch.",
    typicalValues: "Launch RPM: 3,000-8,000 RPM (varies by vehicle) | 0-60 improvement: 0.2-1.0 seconds faster than manual launch | Clutch slip time: 0.3-1.5 seconds | Power modulation: 10-50 times per second",
    whyItMatters: "Enables consistent, repeatable launches. Protects drivetrain from shock loads. Crucial for sub-3-second 0-60 times. Allows average drivers to achieve near-professional launch times. Most important in high-power RWD and AWD vehicles.",
    example: "Nissan GT-R: Launch control manages 600 HP through AWD system, achieving 2.7 sec 0-60. Porsche 911 Turbo S: Launch control + AWD + sticky tires = 2.2 sec 0-60 mph."
  },
  
  "aerodynamics": {
    name: "Aerodynamics & Downforce",
    description: "Management of airflow around vehicle for reduced drag, increased stability, and improved grip through downforce.",
    whatItMeans: "Drag coefficient (Cd): Lower = less resistance (better top speed, fuel economy). Downforce: negative lift pressing car down (better grip, higher cornering speeds). Active aero: adjustable wings/flaps optimize for speed vs. downforce. Undertray/diffuser: accelerate air under car creating vacuum (ground effect).",
    typicalValues: "Drag coefficient: Eco car 0.25-0.30 | Sport sedan 0.28-0.32 | Supercar 0.30-0.35 | Downforce: Street car 0-100 lbs @ 100 mph | Track car 500-1,500 lbs @ 150 mph | Race car 2,000-4,000+ lbs",
    whyItMatters: "Downforce increases grip without adding weight, improving cornering and braking. Too much downforce increases drag, hurting top speed. Active aero provides best of both. Improves high-speed stability. Race cars can corner at 3-5+ lateral Gs with massive downforce.",
    example: "Bugatti Chiron: Active rear wing deploys at speed for stability and braking. McLaren P1: Active aero and DRS maximize downforce (race mode) or minimize drag (top speed mode). Formula 1: generates 3-5x car weight in downforce at speed."
  },
  
  "drivetrain-layout": {
    name: "Drivetrain Layout: FWD / RWD / AWD / 4WD",
    description: "Configuration determining which wheels receive engine power and how power is distributed.",
    whatItMeans: "FWD (Front-Wheel Drive): Engine powers front wheels. Understeer when pushed. Good traction in snow. RWD (Rear-Wheel Drive): Engine powers rear wheels. Oversteer possible. Better balance, handling. AWD (All-Wheel Drive): Power to all wheels, varying distribution. Best traction. 4WD (4-Wheel Drive): Selectable, typically 50/50 split for off-road.",
    typicalValues: "FWD torque steer: noticeable above 250 HP | RWD: 50/50 weight distribution ideal | AWD power split: 100% front to 100% rear (variable) | 4WD: typically 50/50 locked",
    whyItMatters: "Affects handling characteristics, traction, and performance. FWD: economical, good snow traction, torque steer limits power. RWD: performance-oriented, balanced handling, oversteer control needed. AWD: ultimate traction, weight penalty, complexity. 4WD: off-road capability.",
    example: "Honda Civic Type R (FWD): 315 HP with limited-slip diff manages torque steer. BMW M3 (RWD): perfect 50/50 balance, drift mode. Nissan GT-R (AWD): 600 HP distributed intelligently for 2.7 sec 0-60."
  }
};
