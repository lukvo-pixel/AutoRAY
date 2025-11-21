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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Diesel"]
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
    vehicleType: ["Gas", "Diesel"]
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
    vehicleType: ["Gas", "Hybrid", "EV"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel"]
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
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Diesel"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "Diesel"]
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
    vehicleType: ["Gas", "Hybrid"]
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
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Diesel", "Performance"]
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
    vehicleType: ["Diesel"]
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
    vehicleType: ["Diesel"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
    vehicleType: ["Gas", "Hybrid", "EV", "Diesel", "Performance"]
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
