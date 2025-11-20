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
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "Diesel"]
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
    vehicleType: ["Gas", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "Diesel"]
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
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "Diesel"]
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
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "Diesel"]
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
    vehicleType: ["Gas", "Hybrid", "Diesel"]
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
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "Diesel"]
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
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Performance"]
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
    vehicleType: ["Gas", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "Performance"]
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
    vehicleType: ["Gas", "Performance"]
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
    vehicleType: ["Gas", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "Performance"]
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
    vehicleType: ["Gas"]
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
    vehicleType: ["Gas"]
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
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Performance"]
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
    vehicleType: ["Gas", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Diesel"]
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
    vehicleType: ["Gas", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Hybrid", "EV"]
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
    vehicleType: ["Hybrid", "EV"]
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
    vehicleType: ["Hybrid", "EV"]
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
    vehicleType: ["Hybrid", "EV"]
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
    vehicleType: ["Hybrid", "EV"]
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
    vehicleType: ["Hybrid", "EV"]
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
    vehicleType: ["Gas", "Diesel", "Performance"]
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
    vehicleType: ["Performance"]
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
    vehicleType: ["Performance"]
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
    vehicleType: ["Performance"]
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
    vehicleType: ["Performance"]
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
    vehicleType: ["Performance"]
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
