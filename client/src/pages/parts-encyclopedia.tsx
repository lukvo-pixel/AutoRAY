import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, BookOpen, AlertTriangle, DollarSign, Wrench, MapPin, Activity, Clock, Link as LinkIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface PartInfo {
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
}

const partsDatabase: Record<string, PartInfo> = {
  "catalytic converter": {
    name: "Catalytic Converter",
    category: "Exhaust & Emissions System",
    function: "Converts harmful exhaust gases (carbon monoxide, hydrocarbons, and nitrogen oxides) into less harmful substances (carbon dioxide, water vapor, and nitrogen) before they exit the tailpipe.",
    location: "Located in the exhaust system between the engine and the muffler, typically underneath the vehicle.",
    howItWorks: "Contains precious metals (platinum, palladium, rhodium) that act as catalysts. As hot exhaust gases pass through a honeycomb structure coated with these metals, chemical reactions occur that break down toxic pollutants into safer compounds.",
    symptomsOfFailure: [
      "Check Engine Light illuminated (P0420/P0430 codes)",
      "Reduced engine performance and acceleration",
      "Rattling noise from underneath the vehicle",
      "Failed emissions test",
      "Sulfur or rotten egg smell from exhaust",
      "Decreased fuel efficiency"
    ],
    maintenanceInterval: "Typically lasts 100,000-150,000 miles. No regular maintenance required, but can fail due to engine issues or contamination.",
    averageCost: "$1,000-$2,500 (Parts: $400-$1,800, Labor: $100-$700) - varies significantly by vehicle type and catalytic converter type (direct-fit vs. universal).",
    difficultyLevel: "Intermediate",
    relatedParts: ["Oxygen Sensors", "Exhaust Manifold", "Muffler", "Exhaust Pipes"],
    safetyWarnings: "A clogged catalytic converter can cause engine overheating and potential fire risk. Do not ignore symptoms. Thieves often target catalytic converters for their precious metals."
  },
  "brake pads": {
    name: "Brake Pads",
    category: "Brake System",
    function: "Create friction against the brake rotors to slow down and stop the vehicle when the brake pedal is pressed.",
    location: "Located inside the brake caliper assembly, positioned on both sides of the brake rotor at each wheel.",
    howItWorks: "When you press the brake pedal, hydraulic pressure forces the brake caliper pistons to squeeze the brake pads against the spinning rotor. The friction material on the pads grips the rotor, converting kinetic energy into heat and slowing the vehicle.",
    symptomsOfFailure: [
      "Squealing or grinding noise when braking",
      "Reduced braking performance or longer stopping distances",
      "Brake pedal vibration",
      "Brake warning light on dashboard",
      "Visible wear indicator (metal tab scraping rotor)",
      "Vehicle pulling to one side when braking"
    ],
    maintenanceInterval: "Every 25,000-70,000 miles depending on driving style and conditions. Inspect every oil change; replace when pad thickness is 3mm or less.",
    averageCost: "$150-$300 per axle (Parts: $50-$150, Labor: $80-$150). Premium or performance pads can cost more.",
    difficultyLevel: "Beginner",
    relatedParts: ["Brake Rotors", "Brake Calipers", "Brake Fluid", "Brake Lines"],
    safetyWarnings: "Worn brake pads can damage rotors and severely compromise braking ability. Metal-on-metal grinding indicates dangerous wear. Replace immediately if grinding occurs."
  },
  "alternator": {
    name: "Alternator",
    category: "Electrical & Charging System",
    function: "Generates electrical power to charge the battery and supply electricity to all vehicle electrical systems while the engine is running.",
    location: "Mounted on the front of the engine, driven by a serpentine belt or V-belt.",
    howItWorks: "As the engine runs, the belt spins the alternator's pulley, which rotates a magnetic field inside copper windings. This generates alternating current (AC), which is converted to direct current (DC) by internal diodes to charge the 12V battery and power electrical components.",
    symptomsOfFailure: [
      "Battery warning light illuminated on dashboard",
      "Dimming headlights or interior lights",
      "Dead battery or difficulty starting",
      "Electrical accessories malfunctioning",
      "Whining or grinding noise from engine bay",
      "Burning rubber or electrical smell",
      "Flickering dashboard lights"
    ],
    maintenanceInterval: "Typically lasts 80,000-150,000 miles. Have charging system tested during routine maintenance. Serpentine belt should be inspected regularly.",
    averageCost: "$500-$1,000 (Parts: $300-$600, Labor: $150-$400). High-output alternators cost more.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Battery", "Serpentine Belt", "Voltage Regulator", "Battery Cables"],
    safetyWarnings: "A failing alternator can leave you stranded. If the battery light comes on, have it tested immediately. Continuing to drive can drain the battery completely."
  },
  "oxygen sensor": {
    name: "Oxygen Sensor (O2 Sensor)",
    category: "Exhaust & Emissions System",
    function: "Monitors the amount of oxygen in the exhaust gases to help the engine computer optimize the air-fuel mixture for efficient combustion and emissions control.",
    location: "Most vehicles have 2-4 oxygen sensors: at least one before the catalytic converter (upstream) and one after (downstream), mounted in the exhaust pipe or manifold.",
    howItWorks: "The sensor contains a chemical element that generates voltage based on oxygen content in exhaust. It compares oxygen levels in exhaust versus ambient air, sending signals to the ECU (engine control unit) which adjusts fuel injection timing and amount for optimal efficiency.",
    symptomsOfFailure: [
      "Check Engine Light (codes P0130-P0167)",
      "Decreased fuel economy",
      "Rough idle or engine hesitation",
      "Failed emissions test",
      "Black smoke from exhaust",
      "Engine misfires or poor acceleration"
    ],
    maintenanceInterval: "Upstream sensors: 60,000-100,000 miles. Downstream sensors: 100,000-150,000 miles. No regular maintenance, but should be inspected during tune-ups.",
    averageCost: "$200-$500 per sensor (Parts: $50-$300, Labor: $75-$200). Some vehicles have 4+ sensors.",
    difficultyLevel: "Beginner",
    relatedParts: ["Catalytic Converter", "Air-Fuel Ratio Sensor", "Mass Airflow Sensor", "Exhaust System"],
    safetyWarnings: "While a failed O2 sensor won't prevent driving, it reduces fuel efficiency significantly and can damage the catalytic converter over time, leading to expensive repairs."
  },
  "water pump": {
    name: "Water Pump",
    category: "Cooling System",
    function: "Circulates coolant (antifreeze) through the engine block, cylinder head, radiator, and heater core to maintain optimal engine temperature and prevent overheating.",
    location: "Typically mounted on the front of the engine, driven by the serpentine belt or timing belt. Some vehicles have electric water pumps.",
    howItWorks: "The pump's impeller (fan-like blades) spins as the engine runs, creating pressure that pushes coolant through the cooling system passages. Hot coolant from the engine flows to the radiator where it's cooled by airflow, then cycles back through the engine.",
    symptomsOfFailure: [
      "Coolant leak near front of engine",
      "Engine overheating",
      "Steam from under the hood",
      "Grinding or whining noise from front of engine",
      "Coolant level dropping frequently",
      "Temperature gauge reading hot",
      "Heater not working properly"
    ],
    maintenanceInterval: "60,000-100,000 miles. Often replaced with timing belt service if belt-driven. Inspect for leaks during routine maintenance.",
    averageCost: "$300-$750 (Parts: $100-$350, Labor: $200-$450). Can be more if timing belt must be removed.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Thermostat", "Radiator", "Coolant Hoses", "Timing Belt", "Radiator Cap"],
    safetyWarnings: "A failed water pump can cause catastrophic engine damage from overheating. Never continue driving if temperature gauge shows hot. Pull over immediately and turn off engine."
  },
  "spark plugs": {
    name: "Spark Plugs",
    category: "Ignition System",
    function: "Ignite the compressed air-fuel mixture in the combustion chamber by creating an electrical spark, initiating the power stroke that drives the engine.",
    location: "Screwed into the cylinder head, one spark plug per cylinder (4-cylinder = 4 plugs, V6 = 6 plugs, etc.). Accessible from top of engine.",
    howItWorks: "The ignition coil sends high-voltage electricity (15,000-40,000 volts) through the spark plug wire or coil-on-plug to the spark plug. The electricity jumps across a small gap between the center and ground electrode, creating a spark that ignites the fuel mixture at precisely the right moment.",
    symptomsOfFailure: [
      "Engine misfires (rough running)",
      "Check Engine Light (misfire codes P0300-P0312)",
      "Difficulty starting the engine",
      "Poor acceleration or sluggish performance",
      "Increased fuel consumption",
      "Rough idle",
      "Engine hesitation under load"
    ],
    maintenanceInterval: "Conventional: 30,000-50,000 miles. Platinum: 60,000-100,000 miles. Iridium: 100,000-120,000 miles. Check owner's manual for specific recommendations.",
    averageCost: "$100-$400 for a set (Parts: $40-$200, Labor: $40-$200). Varies by plug type and engine accessibility.",
    difficultyLevel: "Beginner",
    relatedParts: ["Ignition Coils", "Spark Plug Wires", "Distributor (older vehicles)", "Engine Control Module"],
    safetyWarnings: "Worn spark plugs can cause catalytic converter damage and poor fuel economy. Always replace all plugs at once, not individually. Use proper gap specification."
  },
  
  // === ENGINE SYSTEM ===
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
    maintenanceInterval: "Every 3,000-10,000 miles depending on oil type. Conventional: 3,000-5,000 miles. Synthetic blend: 5,000-7,500 miles. Full synthetic: 7,500-10,000 miles. Check monthly.",
    averageCost: "$35-$125 (Parts: $25-$75 for oil and filter, Labor: $10-$50 for basic service). Synthetic costs more.",
    difficultyLevel: "Beginner",
    relatedParts: ["Oil Filter", "Oil Pan", "Oil Pump", "PCV Valve", "Oil Drain Plug"],
    safetyWarnings: "Running engine with low or no oil causes immediate catastrophic damage. Never ignore oil pressure warning. Check oil level regularly."
  },
  "oil filter": {
    name: "Oil Filter",
    category: "Engine System",
    function: "Removes contaminants, dirt, and metal particles from engine oil to prevent engine wear and maintain oil cleanliness.",
    location: "Screwed onto engine block, typically on the side or bottom-front of the engine.",
    howItWorks: "Oil flows from the oil pump through the filter's inlet, passes through pleated filter media that traps particles as small as 25-30 microns, then exits through the center tube back into the engine. A bypass valve allows oil flow if filter becomes clogged.",
    symptomsOfFailure: [
      "Low oil pressure",
      "Engine noise or knocking",
      "Dirty or metallic-looking oil",
      "Oil leaks around filter",
      "Poor engine performance"
    ],
    maintenanceInterval: "Replace with every oil change (3,000-10,000 miles depending on oil type).",
    averageCost: "$5-$25 for filter alone. Usually included in oil change service.",
    difficultyLevel: "Beginner",
    relatedParts: ["Engine Oil", "Oil Pan", "Oil Pump", "Oil Pressure Sensor"],
    safetyWarnings: "Always replace filter during oil changes. Using wrong filter size can cause oil leaks or restricted flow."
  },
  "timing belt": {
    name: "Timing Belt",
    category: "Engine System",
    function: "Synchronizes the rotation of the crankshaft and camshaft(s) so that engine valves open and close at the correct times during each cylinder's intake and exhaust strokes.",
    location: "Inside a protective cover on the front of the engine, connecting the crankshaft pulley to the camshaft pulley(s).",
    howItWorks: "The rubber belt with reinforced teeth engages with toothed sprockets on the crankshaft and camshaft(s). As the crankshaft rotates from engine power, the belt rotates the camshaft at exactly half the speed (2:1 ratio), precisely timing valve operation with piston position.",
    symptomsOfFailure: [
      "Engine won't start",
      "Ticking noise from engine front",
      "Engine misfires",
      "Oil leaking from timing cover",
      "Rough idle or loss of power",
      "Visible belt cracks or fraying (if inspected)"
    ],
    maintenanceInterval: "60,000-105,000 miles depending on manufacturer. This is critical preventive maintenance. Some engines use timing chains that last longer.",
    averageCost: "$500-$2,000 (Parts: $150-$500, Labor: $350-$1,500). Often includes water pump, tensioner, and seals.",
    difficultyLevel: "Advanced",
    relatedParts: ["Timing Belt Tensioner", "Water Pump", "Camshaft", "Crankshaft", "Valve Cover"],
    safetyWarnings: "CRITICAL: In interference engines, a broken timing belt causes pistons to hit valves, resulting in $3,000-$5,000+ engine damage. Replace on schedule without fail."
  },
  "timing chain": {
    name: "Timing Chain",
    category: "Engine System",
    function: "Synchronizes crankshaft and camshaft rotation (same as timing belt but uses metal chain instead of rubber belt).",
    location: "Inside the engine's timing cover on the front, running between crankshaft and camshaft sprockets.",
    howItWorks: "Metal chain with roller links engages with sprockets on the crankshaft and camshaft(s). Hydraulic tensioners maintain proper chain tension. Runs in engine oil for lubrication and cooling.",
    symptomsOfFailure: [
      "Rattling noise from front of engine at startup",
      "Check Engine Light (timing-related codes)",
      "Engine misfires or rough running",
      "Metal shavings in oil",
      "Poor performance or reduced power",
      "Engine won't start (if chain breaks)"
    ],
    maintenanceInterval: "Typically 150,000-300,000 miles or lifetime of engine. Tensioners and guides may need replacement earlier (80,000-150,000 miles).",
    averageCost: "$1,500-$3,500 (Parts: $400-$1,000, Labor: $1,000-$2,500). Complex job requiring engine disassembly.",
    difficultyLevel: "Advanced",
    relatedParts: ["Chain Tensioner", "Chain Guides", "Timing Cover", "Oil Pump", "Camshaft Phasers"],
    safetyWarnings: "A stretched or broken timing chain can cause severe engine damage. Address rattling noises immediately. Maintain proper oil changes to prevent chain wear."
  },
  "air filter": {
    name: "Air Filter",
    category: "Engine System",
    function: "Filters dirt, dust, pollen, and debris from air entering the engine to protect internal components and ensure clean air for combustion.",
    location: "Inside the air filter housing (airbox) connected to the intake system, usually near the front of the engine bay.",
    howItWorks: "Air is drawn through the filter media (pleated paper, cotton, or foam) which traps particles while allowing clean air to flow to the throttle body and engine. The filter acts as the engine's lungs.",
    symptomsOfFailure: [
      "Reduced acceleration",
      "Decreased fuel economy",
      "Engine misfires or rough idle",
      "Black smoke from exhaust",
      "Check Engine Light (rich fuel mixture)",
      "Unusual engine sounds on acceleration"
    ],
    maintenanceInterval: "Every 15,000-30,000 miles, or annually. More frequent in dusty conditions. Inspect every oil change.",
    averageCost: "$20-$50 (Parts: $10-$30, Labor: $10-$20 if not DIY). Very easy to replace yourself.",
    difficultyLevel: "Beginner",
    relatedParts: ["Mass Airflow Sensor", "Throttle Body", "Intake Manifold", "Air Intake Hose"],
    safetyWarnings: "A severely clogged filter can cause engine damage from debris ingestion or improper air-fuel mixture. Easy and cheap to replace - don't neglect it."
  },
  "fuel filter": {
    name: "Fuel Filter",
    category: "Fuel System",
    function: "Removes dirt, rust, and contaminants from fuel before it reaches the fuel injectors or carburetor, protecting the fuel system.",
    location: "Along the fuel line, either under the vehicle near the fuel tank, inside the tank (part of fuel pump assembly), or in the engine bay.",
    howItWorks: "Fuel passes through filter media (paper or nylon mesh) that traps particles as small as 10-20 microns. Clean fuel then flows to the fuel rail and injectors. Some modern vehicles have lifetime filters integrated with the fuel pump.",
    symptomsOfFailure: [
      "Engine hesitation or sputtering under acceleration",
      "Difficulty starting the engine",
      "Engine stalling at low speeds",
      "Rough idle or misfires",
      "Reduced power especially uphill",
      "Check Engine Light (fuel pressure codes)"
    ],
    maintenanceInterval: "Every 30,000-60,000 miles. Many newer vehicles have lifetime filters. Check owner's manual.",
    averageCost: "$50-$200 (Parts: $20-$80, Labor: $30-$120). In-tank filters cost more to replace.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Fuel Pump", "Fuel Injectors", "Fuel Pressure Regulator", "Fuel Lines"],
    safetyWarnings: "Work with fuel requires caution. Relieve fuel pressure before replacing filter. Keep fire extinguisher nearby. No smoking."
  },
  "fuel pump": {
    name: "Fuel Pump",
    category: "Fuel System",
    function: "Draws gasoline from the fuel tank and delivers it under pressure to the fuel injectors or carburetor.",
    location: "Most modern vehicles: inside the fuel tank. Older vehicles: mounted on the engine or frame rail.",
    howItWorks: "An electric motor drives an impeller or rotor that creates pressure (40-60 PSI for port injection, 500-2,000 PSI for direct injection). The pump constantly runs when the engine is on, pushing fuel through the lines to maintain system pressure.",
    symptomsOfFailure: [
      "Engine sputtering at high speeds",
      "Power loss under load (going uphill, carrying heavy load)",
      "Whining noise from fuel tank",
      "Difficulty starting or won't start",
      "Engine surging",
      "Stalling at operating temperature"
    ],
    maintenanceInterval: "Typically 100,000+ miles. No routine maintenance. Lifespan extended by keeping tank above 1/4 full.",
    averageCost: "$400-$800 (Parts: $200-$500, Labor: $200-$400). Requires dropping fuel tank on many vehicles.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Fuel Filter", "Fuel Pressure Regulator", "Fuel Tank", "Fuel Injectors"],
    safetyWarnings: "Fuel system work is hazardous. Relieve pressure before service. Fuel is highly flammable. Ensure proper ventilation."
  },
  "fuel injectors": {
    name: "Fuel Injectors",
    category: "Fuel System",
    function: "Precisely spray atomized fuel into the engine's intake manifold or directly into the combustion chamber at the exact moment needed for optimal combustion.",
    location: "Port injection: intake manifold. Direct injection: cylinder head. One injector per cylinder.",
    howItWorks: "The ECU sends electrical pulses to open the injector's solenoid valve for precise durations (milliseconds). Fuel under pressure sprays through a tiny nozzle in a fine mist pattern. The ECU adjusts injection timing and duration based on sensor data for optimal air-fuel ratio.",
    symptomsOfFailure: [
      "Engine misfires or rough idle",
      "Poor fuel economy",
      "Lack of power or hesitation",
      "Check Engine Light (misfire or fuel trim codes)",
      "Hard starting",
      "Fuel smell or visible leaks",
      "Failed emissions test"
    ],
    maintenanceInterval: "Can last 100,000+ miles. Use quality fuel and fuel system cleaner every 30,000 miles. Clean or replace as needed.",
    averageCost: "$300-$900 (Parts: $150-$600 for set, Labor: $150-$300). Individual injector: $100-$200.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Fuel Rail", "Fuel Pump", "Fuel Pressure Regulator", "O2 Sensors", "ECU"],
    safetyWarnings: "Clogged injectors cause misfires and catalytic converter damage. Leaking injectors are fire hazards and dilute engine oil."
  },
  
  // === TRANSMISSION & DRIVETRAIN ===
  "transmission fluid": {
    name: "Transmission Fluid",
    category: "Transmission & Drivetrain",
    function: "Lubricates transmission gears and bearings, cools components, enables hydraulic operation of clutches and servos, and prevents corrosion.",
    location: "Inside the transmission housing. Checked via dipstick (traditional) or through fill plug (sealed transmissions).",
    howItWorks: "Automatic: fluid acts as hydraulic medium to engage clutch packs and shift gears, while also lubricating and cooling. Manual: fluid lubricates gears and synchronizers. Circulates through transmission under pressure.",
    symptomsOfFailure: [
      "Slipping gears or delayed engagement",
      "Rough or hard shifting",
      "Grinding or whining noises",
      "Transmission overheating",
      "Fluid leaks (red or brown fluid under vehicle)",
      "Burning smell",
      "Check Engine Light (transmission codes)"
    ],
    maintenanceInterval: "Automatic: 30,000-60,000 miles (severe use) or 60,000-100,000 miles (normal). Manual: 30,000-60,000 miles. Many 'lifetime' fluids still benefit from changes at 100,000 miles.",
    averageCost: "$150-$250 (Fluid: $50-$100, Labor: $100-$150). Flush services: $200-$350.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Transmission Filter", "Transmission Pan", "Torque Converter", "Clutch Packs"],
    safetyWarnings: "Low or contaminated fluid causes transmission failure ($2,500-$5,000 rebuild). Never overfill. Use only specified fluid type for your transmission."
  },
  "clutch": {
    name: "Clutch Assembly",
    category: "Transmission & Drivetrain",
    function: "In manual transmissions, temporarily disconnects engine power from the transmission to allow gear changes without grinding.",
    location: "Sandwiched between the engine and transmission, inside the bell housing.",
    howItWorks: "When clutch pedal is pressed, it releases pressure plate via hydraulic or cable system, separating friction disc from flywheel. This breaks the connection between engine and transmission. Releasing pedal re-engages the clutch, transmitting engine power to transmission gears.",
    symptomsOfFailure: [
      "Slipping (engine revs but car doesn't accelerate)",
      "Difficulty shifting gears",
      "Burning smell",
      "Soft or spongy clutch pedal",
      "Grinding noise when shifting",
      "Clutch pedal stays on floor",
      "Shuddering when engaging"
    ],
    maintenanceInterval: "60,000-100,000 miles depending on driving style. City driving and heavy loads reduce lifespan. Smooth driving extends life.",
    averageCost: "$1,000-$2,000 (Parts: $400-$800, Labor: $600-$1,200). Requires transmission removal.",
    difficultyLevel: "Advanced",
    relatedParts: ["Flywheel", "Pressure Plate", "Clutch Disc", "Throwout Bearing", "Clutch Master Cylinder"],
    safetyWarnings: "A slipping clutch can leave you stranded and damage the flywheel. Address symptoms early. Always replace as a complete kit."
  },
  "cv joints": {
    name: "CV Joints (Constant Velocity Joints)",
    category: "Transmission & Drivetrain",
    function: "Transfer power from the transmission to the wheels while allowing for steering and suspension movement on front-wheel and all-wheel drive vehicles.",
    location: "On both ends of the axle shafts (half-shafts). Inner CV joint connects to transmission, outer CV joint connects to wheel hub.",
    howItWorks: "Ball bearings in a special housing allow the axle to bend and flex while rotating, transmitting power smoothly through steering and suspension travel. Protected by rubber boots filled with grease.",
    symptomsOfFailure: [
      "Clicking or popping noise during turns",
      "Grease splattered on wheel well (torn boot)",
      "Clunking noise during acceleration",
      "Vibration at highway speeds",
      "Visible torn or cracked CV boot",
      "Excessive vibration while driving"
    ],
    maintenanceInterval: "Inspect boots every oil change. Boots last 50,000-100,000 miles. If boot tears, replace immediately to save joint. Joints can last 100,000-200,000+ miles if boots are maintained.",
    averageCost: "$300-$800 per axle (Parts: $150-$400, Labor: $150-$400). Boot replacement alone: $150-$250.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Axle Shaft", "CV Boot", "Wheel Bearing", "Transmission Output Shaft"],
    safetyWarnings: "A torn CV boot will destroy the joint in a few thousand miles. Replace boots immediately when torn. A failed CV joint can cause loss of power to wheels."
  },
  "differential": {
    name: "Differential",
    category: "Transmission & Drivetrain",
    function: "Allows wheels to rotate at different speeds while turning (outside wheel travels farther than inside wheel) while transmitting power from driveshaft to axles.",
    location: "Rear axle housing (RWD/AWD), front axle or transaxle (FWD/AWD), or transfer case (4WD/AWD).",
    howItWorks: "Uses a system of gears (ring, pinion, and spider gears) to split engine torque between two wheels. When turning, the differential allows the outer wheel to rotate faster than the inner wheel while both receive power.",
    symptomsOfFailure: [
      "Whining or howling noise (speed-dependent)",
      "Clunking when accelerating or decelerating",
      "Vibration at highway speeds",
      "Gear oil leaks",
      "Difficulty turning",
      "Excessive tire wear on one side"
    ],
    maintenanceInterval: "Change differential fluid every 30,000-60,000 miles. Inspect for leaks annually.",
    averageCost: "Fluid change: $80-$150. Rebuild: $1,500-$3,000. Replacement: $2,000-$4,000.",
    difficultyLevel: "Advanced",
    relatedParts: ["Ring and Pinion Gears", "Axle Shafts", "Differential Fluid", "Drive Shaft"],
    safetyWarnings: "Low differential fluid causes rapid wear and expensive damage. Address noise immediately to prevent complete failure."
  },
  
  // === BRAKE SYSTEM ===
  "brake rotors": {
    name: "Brake Rotors (Discs)",
    category: "Brake System",
    function: "Provide a smooth, flat surface for brake pads to clamp against, converting kinetic energy to heat through friction to slow the vehicle.",
    location: "Mounted to wheel hub, one rotor per wheel (front and rear on disc brake systems).",
    howItWorks: "As brake pads squeeze against both sides of the spinning rotor, friction generates heat that slows wheel rotation. Ventilated rotors have internal fins for better heat dissipation. Material is typically cast iron or carbon-ceramic (performance vehicles).",
    symptomsOfFailure: [
      "Pulsating or vibrating brake pedal",
      "Squealing or grinding noises",
      "Longer stopping distances",
      "Visible grooves, cracks, or hot spots on rotor surface",
      "Blue discoloration (overheated)",
      "Vehicle pulls to one side when braking"
    ],
    maintenanceInterval: "Inspect with every brake pad change. Resurface or replace every 50,000-70,000 miles or when minimum thickness is reached. Replace in pairs (both front or both rear).",
    averageCost: "$200-$400 per axle (Parts: $100-$250, Labor: $100-$200). Performance rotors cost more.",
    difficultyLevel: "Beginner",
    relatedParts: ["Brake Pads", "Brake Calipers", "Wheel Bearings", "Wheel Hub"],
    safetyWarnings: "Warped or excessively worn rotors severely reduce braking effectiveness. Minimum thickness stamped on rotor. Never machine rotors below minimum specification."
  },
  "brake calipers": {
    name: "Brake Calipers",
    category: "Brake System",
    function: "House the brake pads and use hydraulic pressure to squeeze them against the brake rotor when the brake pedal is pressed.",
    location: "Mounted to the suspension near each wheel, straddling the brake rotor.",
    howItWorks: "When you press the brake pedal, brake fluid under pressure enters the caliper and pushes piston(s) outward. The pistons force the brake pads against the rotor. Releasing the pedal allows the piston seal to retract the piston slightly, releasing pad pressure.",
    symptomsOfFailure: [
      "Vehicle pulls to one side when braking (seized caliper)",
      "Brake pedal feels soft or goes to floor",
      "Uneven brake pad wear",
      "Brake fluid leak at the wheel",
      "Grinding or rubbing noise",
      "Excessive heat from one wheel",
      "Stuck parking brake"
    ],
    maintenanceInterval: "Inspect during brake service. Can last 75,000-100,000+ miles. Rebuild or replace as needed. Lubricate slide pins during pad changes.",
    averageCost: "$300-$800 per caliper (Parts: $100-$400, Labor: $150-$400). Loaded calipers (with pads) cost more.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Brake Pads", "Brake Rotors", "Brake Fluid", "Brake Lines", "Brake Hoses"],
    safetyWarnings: "A seized caliper can cause brake fade or fire from extreme heat. A leaking caliper loses brake fluid, leading to brake failure. Bleed brakes after caliper replacement."
  },
  "brake fluid": {
    name: "Brake Fluid",
    category: "Brake System",
    function: "Transmits hydraulic pressure from the brake pedal through brake lines to the calipers/wheel cylinders, enabling the brakes to function.",
    location: "Stored in brake master cylinder reservoir under hood, circulated through brake lines to all four wheels.",
    howItWorks: "Incompressible hydraulic fluid transfers force from master cylinder to wheel cylinders or calipers. When you press the pedal, the master cylinder pressurizes fluid (up to 2,000 PSI), which is transmitted instantly through the brake lines to activate the brakes.",
    symptomsOfFailure: [
      "Soft or spongy brake pedal",
      "Brake pedal sinks to floor",
      "Longer stopping distances",
      "ABS warning light",
      "Visible fluid leaks",
      "Dark or contaminated fluid color",
      "Corrosion in brake system"
    ],
    maintenanceInterval: "Every 2-3 years or 24,000-36,000 miles. Brake fluid absorbs moisture over time, reducing effectiveness. Flush system when replacing brake components.",
    averageCost: "$80-$150 (Fluid: $15-$30, Labor: $60-$120 for complete flush).",
    difficultyLevel: "Intermediate",
    relatedParts: ["Master Cylinder", "Brake Lines", "Calipers", "Wheel Cylinders", "ABS Module"],
    safetyWarnings: "CRITICAL: Brake fluid is hygroscopic (absorbs water), which lowers boiling point and can cause brake failure. Old fluid can cause brake fade on long downhill descents. Use only specified DOT rating."
  },
  "master cylinder": {
    name: "Brake Master Cylinder",
    category: "Brake System",
    function: "Converts mechanical force from the brake pedal into hydraulic pressure that operates the brakes at all four wheels.",
    location: "Mounted on the firewall in the engine bay, directly connected to the brake pedal.",
    howItWorks: "Dual-chamber design (split system) sends fluid to front and rear brakes separately. When pedal is pressed, a pushrod moves pistons inside the cylinder, pressurizing brake fluid. Residual check valves maintain slight pressure to prevent air entry.",
    symptomsOfFailure: [
      "Soft, spongy, or sinking brake pedal",
      "Brake pedal goes to floor",
      "Brake fluid leaking at firewall or pedal area",
      "Brake warning light on",
      "Hard pedal with reduced braking power",
      "Uneven braking between front and rear"
    ],
    maintenanceInterval: "Can last 100,000-150,000+ miles. Inspect during brake service. Replace if leaking or internally worn.",
    averageCost: "$250-$550 (Parts: $100-$300, Labor: $150-$250). Requires brake system bleeding.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Brake Fluid", "Brake Booster", "Brake Lines", "Proportioning Valve"],
    safetyWarnings: "A failed master cylinder can cause total brake failure. If pedal sinks to floor, do not drive vehicle. Tow to repair facility immediately."
  },
  
  // === SUSPENSION & STEERING ===
  "shock absorbers": {
    name: "Shock Absorbers (Shocks)",
    category: "Suspension & Steering",
    function: "Control spring oscillation and dampen road impacts to maintain tire contact with the road and provide a smooth, stable ride.",
    location: "One at each wheel, mounted between the frame/body and suspension components (control arms or axle).",
    howItWorks: "Hydraulic piston moves through oil-filled cylinder, converting kinetic energy to heat. As suspension moves, the piston forces oil through small passages, creating resistance that dampens spring bounce. Gas-charged shocks use nitrogen for better performance.",
    symptomsOfFailure: [
      "Bouncy or rough ride",
      "Vehicle nose dives when braking",
      "Swaying or rolling in turns",
      "Uneven or cupped tire wear",
      "Oil leaking from shock body",
      "Longer stopping distances",
      "Rattling or clunking over bumps"
    ],
    maintenanceInterval: "50,000-100,000 miles depending on driving conditions. No routine maintenance. Inspect for leaks during service.",
    averageCost: "$300-$700 for four shocks (Parts: $200-$500, Labor: $100-$250). Performance shocks cost more.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Struts", "Springs", "Control Arms", "Sway Bar", "Suspension Bushings"],
    safetyWarnings: "Worn shocks increase stopping distance and reduce control. Replace in pairs (both front or both rear) to maintain balanced handling."
  },
  "struts": {
    name: "Struts (MacPherson Struts)",
    category: "Suspension & Steering",
    function: "Combine shock absorber, coil spring, and structural support into one unit, providing damping, spring support, and maintaining wheel alignment.",
    location: "Front and/or rear suspension, mounted between wheel hub and chassis. Common on front-wheel drive vehicles.",
    howItWorks: "Similar to shocks but serve as structural suspension component. The coil spring supports vehicle weight while the internal shock absorber dampens movement. The strut assembly pivots for steering (front struts).",
    symptomsOfFailure: [
      "Knocking noise over bumps",
      "Uneven tire wear",
      "Poor handling or steering response",
      "Vehicle pulls to one side",
      "Visible oil leaking from strut",
      "Excessive bouncing",
      "Rough ride quality"
    ],
    maintenanceInterval: "60,000-100,000 miles. Inspect during alignment service. Replace in pairs.",
    averageCost: "$500-$1,200 for a pair (Parts: $300-$700, Labor: $200-$500). Requires wheel alignment after replacement.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Strut Mount", "Coil Springs", "Wheel Bearings", "Control Arms", "Alignment"],
    safetyWarnings: "Failed struts severely affect handling and increase stopping distance. Always perform wheel alignment after strut replacement."
  },
  "ball joints": {
    name: "Ball Joints",
    category: "Suspension & Steering",
    function: "Pivot points that connect control arms to steering knuckles, allowing suspension movement and steering while supporting the vehicle's weight.",
    location: "Upper and/or lower positions on the steering knuckle, where control arms attach. Most vehicles have at least two per front wheel.",
    howItWorks: "A bearing stud and socket enclosed in a steel housing allows multi-directional movement. The ball joint pivots as the suspension moves up and down and as the wheel steers left and right, while bearing the vehicle's load.",
    symptomsOfFailure: [
      "Clunking or knocking noise over bumps",
      "Steering wander or looseness",
      "Uneven tire wear on inner or outer edge",
      "Vehicle pulls to one side",
      "Steering vibration",
      "Visible play when wheel is jacked up",
      "Torn rubber boots"
    ],
    maintenanceInterval: "Inspect annually or every 12,000 miles. Can last 70,000-150,000 miles. Replace when excessive play is detected. Some are sealed (no maintenance), others have grease fittings.",
    averageCost: "$300-$800 for both sides (Parts: $150-$400, Labor: $150-$400). Requires wheel alignment.",
    difficultyLevel: "Advanced",
    relatedParts: ["Control Arms", "Steering Knuckle", "Tie Rods", "Wheel Alignment"],
    safetyWarnings: "CRITICAL: A separated ball joint can cause wheel to collapse, leading to loss of control and severe accident. Address clunking noises immediately."
  },
  "tie rods": {
    name: "Tie Rod Ends",
    category: "Suspension & Steering",
    function: "Connect the steering rack to the steering knuckle, transmitting steering input from the steering wheel to the wheels.",
    location: "Between the steering rack and wheel hub on both sides. Consists of inner and outer tie rod ends per side.",
    howItWorks: "When you turn the steering wheel, the rack moves laterally, pushing or pulling the tie rods which pivot the steering knuckles and turn the wheels. Ball-and-socket joints allow for suspension movement while steering.",
    symptomsOfFailure: [
      "Loose or wandering steering",
      "Steering wheel vibration or shimmy",
      "Uneven tire wear on inner or outer edge",
      "Squealing noise when turning",
      "Vehicle pulls to one side",
      "Play in steering wheel",
      "Front end misalignment"
    ],
    maintenanceInterval: "Inspect annually. Can last 60,000-100,000+ miles. Replace when excessive play is detected or boots are torn.",
    averageCost: "$200-$500 per side (Parts: $80-$200, Labor: $120-$300). Requires wheel alignment after replacement.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Steering Rack", "Ball Joints", "Steering Knuckle", "Power Steering Pump"],
    safetyWarnings: "A separated tie rod end causes complete loss of steering control. Inspect regularly. Address loose steering immediately."
  },
  "power steering pump": {
    name: "Power Steering Pump",
    category: "Suspension & Steering",
    function: "Pressurizes hydraulic fluid to assist the driver in turning the steering wheel with less effort.",
    location: "Mounted on the engine, driven by serpentine belt. Connected to power steering fluid reservoir.",
    howItWorks: "Belt-driven pump pressurizes power steering fluid (up to 1,500 PSI) and sends it to the steering rack or gearbox. As you turn the wheel, a control valve directs pressurized fluid to assist the turning motion. Electric power steering (EPS) systems use an electric motor instead.",
    symptomsOfFailure: [
      "Whining or groaning noise when turning",
      "Hard or stiff steering",
      "Power steering fluid leak",
      "Fluid reservoir consistently low",
      "Jerky or erratic steering assist",
      "Burning smell from engine bay",
      "Squealing from belt area"
    ],
    maintenanceInterval: "Can last 100,000+ miles. Check fluid level monthly. Change fluid every 50,000-75,000 miles. Inspect belt and hoses regularly.",
    averageCost: "$400-$800 (Parts: $200-$450, Labor: $150-$350).",
    difficultyLevel: "Intermediate",
    relatedParts: ["Power Steering Fluid", "Steering Rack", "Serpentine Belt", "Pressure Hoses"],
    safetyWarnings: "Loss of power steering makes vehicle difficult to control, especially at low speeds. Low fluid can damage pump and rack. Address leaks promptly."
  },
  "steering rack": {
    name: "Steering Rack (Rack and Pinion)",
    category: "Suspension & Steering",
    function: "Converts rotational motion from the steering wheel into linear motion that turns the wheels left or right.",
    location: "Mounted across the firewall or subframe, behind the engine, with tie rods extending to each front wheel.",
    howItWorks: "The steering shaft connects to a pinion gear that meshes with a toothed rack (horizontal bar). As you turn the wheel, the pinion rotates and moves the rack laterally. Tie rods attached to the rack push or pull the steering knuckles, turning the wheels.",
    symptomsOfFailure: [
      "Loose or wandering steering",
      "Fluid leaking from rack boots",
      "Grinding or clicking when turning",
      "Steering wheel doesn't return to center",
      "Power steering failure",
      "Tight or binding steering",
      "Play in steering wheel"
    ],
    maintenanceInterval: "Can last 100,000-200,000+ miles. Inspect for leaks and damaged boots annually. No routine maintenance.",
    averageCost: "$800-$2,000 (Parts: $400-$1,200, Labor: $400-$800). Requires wheel alignment.",
    difficultyLevel: "Advanced",
    relatedParts: ["Tie Rod Ends", "Power Steering Pump", "Steering Column", "Rack Boots"],
    safetyWarnings: "A failed steering rack can cause loss of steering control. Leaking power steering fluid damages the rack internally. Address leaks immediately."
  },
  
  // === ELECTRICAL SYSTEM ===
  "battery": {
    name: "Car Battery",
    category: "Electrical & Charging System",
    function: "Stores electrical energy to start the engine and powers electrical systems when the engine is off. Provides backup power when alternator demand exceeds output.",
    location: "Under the hood, typically near the front of the engine bay. Some vehicles have batteries in trunk or under rear seat.",
    howItWorks: "Lead-acid chemical reaction between lead plates and sulfuric acid electrolyte produces 12.6 volts DC. When starting, battery delivers high current (400-800+ amps) to the starter motor. While running, alternator recharges the battery.",
    symptomsOfFailure: [
      "Slow engine cranking or clicking sound",
      "Dim headlights or interior lights",
      "Electrical accessories not working properly",
      "Check battery or charging system light",
      "Swollen or bloated battery case",
      "Corrosion on battery terminals",
      "Age over 3-5 years (proactive replacement)"
    ],
    maintenanceInterval: "Typically 3-5 years lifespan. Test annually after 3 years. Clean terminals yearly. Keep battery terminals tight and corrosion-free.",
    averageCost: "$100-$300 (Economy: $100-$150, Standard: $150-$200, Premium/AGM: $200-$300). Many retailers install free.",
    difficultyLevel: "Beginner",
    relatedParts: ["Alternator", "Starter Motor", "Battery Cables", "Battery Terminals"],
    safetyWarnings: "Batteries contain sulfuric acid and produce explosive hydrogen gas. Wear eye protection. Connect jumper cables in correct order. Recycle old batteries."
  },
  "starter motor": {
    name: "Starter Motor",
    category: "Electrical & Charging System",
    function: "Cranks the engine to initiate the combustion process when you turn the ignition key or press the start button.",
    location: "Mounted on the transmission bell housing or engine block, connected to the flywheel or flexplate.",
    howItWorks: "When ignition is engaged, battery sends high current to starter solenoid, which engages a gear (pinion) with the engine's flywheel and activates the electric motor. The motor spins the flywheel, cranking the engine until it starts running on its own.",
    symptomsOfFailure: [
      "Clicking sound when turning key (dead starter or low battery)",
      "Engine won't crank or slow cranking",
      "Grinding noise during startup",
      "Starter runs but engine doesn't crank",
      "Smoke from engine bay when starting",
      "Freewheeling (starter spins but doesn't engage)",
      "Intermittent starting issues"
    ],
    maintenanceInterval: "Typically lasts 80,000-150,000 miles. No routine maintenance. May fail suddenly or show gradual decline.",
    averageCost: "$300-$600 (Parts: $150-$400, Labor: $100-$250). Varies by accessibility.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Battery", "Starter Solenoid", "Flywheel", "Ignition Switch", "Battery Cables"],
    safetyWarnings: "Ensure vehicle is in Park or Neutral before starting. A failing starter can leave you stranded. Grinding noise indicates flywheel damage."
  },
  "ignition coil": {
    name: "Ignition Coil",
    category: "Ignition System",
    function: "Transforms the battery's 12 volts into 15,000-40,000 volts needed to create a spark at the spark plugs.",
    location: "On or near the engine. Modern vehicles: one coil per cylinder (coil-on-plug). Older vehicles: single coil with distributor or coil pack.",
    howItWorks: "Uses electromagnetic induction with primary and secondary windings. When ECU interrupts current to primary winding, collapsing magnetic field induces high voltage in secondary winding, sent directly to spark plug or through distributor.",
    symptomsOfFailure: [
      "Engine misfires or rough running",
      "Check Engine Light (misfire codes)",
      "Difficulty starting",
      "Poor fuel economy",
      "Backfiring from exhaust",
      "Lack of power or hesitation",
      "Stalling"
    ],
    maintenanceInterval: "Can last 100,000+ miles. No routine maintenance. Replace when faulty. Modern coil-on-plug systems fail individually.",
    averageCost: "$150-$400 per coil (Parts: $75-$200, Labor: $50-$200). Single coil: $200-$400. Coil pack: $300-$600.",
    difficultyLevel: "Beginner",
    relatedParts: ["Spark Plugs", "Spark Plug Wires", "ECU", "Camshaft Position Sensor"],
    safetyWarnings: "Failed ignition coils cause misfires that damage catalytic converters. Do not touch ignition system while engine is running - high voltage shock hazard."
  },
  
  // === COOLING SYSTEM ===
  "radiator": {
    name: "Radiator",
    category: "Cooling System",
    function: "Dissipates heat from engine coolant into the air, preventing engine overheating.",
    location: "Front of the vehicle, behind the grille, ahead of the engine. Mounted with cooling fans.",
    howItWorks: "Hot coolant from the engine flows into radiator tanks and through hundreds of thin tubes. Air flowing through fins removes heat from coolant. Cooled coolant returns to the engine. Electric or belt-driven fans increase airflow when needed.",
    symptomsOfFailure: [
      "Engine overheating",
      "Coolant leaks (green, orange, or pink fluid)",
      "Low coolant level",
      "Visible radiator damage or corrosion",
      "Steam from under hood",
      "Sweet smell from engine bay",
      "Discolored or rusty coolant"
    ],
    maintenanceInterval: "Can last 80,000-150,000+ miles. Flush coolant system every 30,000-50,000 miles or per manufacturer spec. Inspect for leaks and damage regularly.",
    averageCost: "$400-$900 (Parts: $200-$500, Labor: $200-$400). Includes coolant refill.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Water Pump", "Thermostat", "Radiator Hoses", "Radiator Cap", "Cooling Fans"],
    safetyWarnings: "Never remove radiator cap when engine is hot - severe burn risk from pressurized steam. Overheating causes engine damage. Address leaks immediately."
  },
  "thermostat": {
    name: "Engine Thermostat",
    category: "Cooling System",
    function: "Regulates coolant flow between engine and radiator to maintain optimal engine operating temperature (typically 195-220°F).",
    location: "Inside thermostat housing where upper radiator hose connects to engine block or cylinder head.",
    howItWorks: "Wax-filled valve remains closed when engine is cold, allowing it to warm up quickly. At operating temperature, wax expands and opens valve, allowing coolant to flow to radiator. Closes again if engine cools below setpoint.",
    symptomsOfFailure: [
      "Engine overheating",
      "Engine takes too long to warm up",
      "Heater produces cold air",
      "Temperature gauge fluctuates",
      "Check Engine Light (coolant temp codes)",
      "Poor fuel economy",
      "Coolant leak at thermostat housing"
    ],
    maintenanceInterval: "Can last 100,000+ miles. Replace if stuck open or closed. Often replaced during timing belt or water pump service.",
    averageCost: "$150-$300 (Parts: $20-$80, Labor: $100-$200). Simple part but requires coolant drain and refill.",
    difficultyLevel: "Beginner",
    relatedParts: ["Water Pump", "Radiator", "Coolant Temperature Sensor", "Radiator Hoses"],
    safetyWarnings: "A stuck-closed thermostat causes rapid overheating and engine damage. A stuck-open thermostat prevents proper warmup, increasing emissions and wear."
  },
  "radiator hoses": {
    name: "Radiator Hoses",
    category: "Cooling System",
    function: "Transport coolant between the engine, radiator, and heater core under pressure and high temperatures.",
    location: "Upper hose: connects radiator top tank to engine. Lower hose: connects radiator bottom tank to water pump. Heater hoses: connect to firewall.",
    howItWorks: "Reinforced rubber hoses withstand coolant pressure (15-20 PSI) and temperatures up to 250°F+. Upper hose carries hot coolant to radiator, lower hose returns cooled coolant to engine.",
    symptomsOfFailure: [
      "Visible cracks, bulges, or soft spots on hose",
      "Coolant leaks at hose connections",
      "Low coolant level",
      "Engine overheating",
      "Collapsed or kinked hose",
      "Sweet smell from engine bay",
      "Steam from under hood"
    ],
    maintenanceInterval: "Inspect every oil change. Replace every 4-5 years or 60,000 miles as preventive maintenance. Replace if showing signs of wear.",
    averageCost: "$150-$300 for both hoses (Parts: $50-$100, Labor: $80-$200). Includes coolant replacement.",
    difficultyLevel: "Beginner",
    relatedParts: ["Radiator", "Water Pump", "Thermostat", "Hose Clamps", "Coolant"],
    safetyWarnings: "A burst radiator hose causes immediate coolant loss and overheating. Inspect hoses for age-related deterioration. Replace proactively."
  },
  
  // === EXHAUST & EMISSIONS ===
  "muffler": {
    name: "Muffler",
    category: "Exhaust & Emissions System",
    function: "Reduces exhaust noise to acceptable levels by canceling sound waves and dissipating sound energy.",
    location: "Near the rear of the vehicle, after the catalytic converter and resonator, before the tailpipe.",
    howItWorks: "Contains internal chambers, baffles, and perforated tubes that reflect sound waves back on themselves, causing destructive interference. Sound energy is converted to heat through friction in the absorptive material.",
    symptomsOfFailure: [
      "Loud exhaust noise",
      "Rumbling or roaring sound",
      "Rattling noise from underside",
      "Visible rust holes or damage",
      "Exhaust smell in cabin",
      "Decreased fuel economy",
      "Failed emissions test (if leaking)"
    ],
    maintenanceInterval: "Can last 40,000-80,000 miles in normal conditions. Rust belt areas: shorter lifespan. Stainless steel mufflers last longer. No routine maintenance.",
    averageCost: "$150-$500 (Parts: $75-$300, Labor: $75-$200). Performance mufflers cost more.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Catalytic Converter", "Exhaust Pipes", "Resonator", "Tailpipe", "Exhaust Hangers"],
    safetyWarnings: "Exhaust leaks before catalytic converter are loud and polluting. Leaks can allow carbon monoxide into cabin. Address immediately."
  },
  "egr valve": {
    name: "EGR Valve (Exhaust Gas Recirculation)",
    category: "Exhaust & Emissions System",
    function: "Recirculates a portion of exhaust gases back into the intake to lower combustion temperatures and reduce nitrogen oxide (NOx) emissions.",
    location: "Mounted on or near the intake manifold, connected to the exhaust manifold via a passage or tube.",
    howItWorks: "ECU controls valve opening based on engine conditions. Valve opens to allow inert exhaust gases (5-15% of intake charge) to mix with fresh air-fuel mixture, lowering peak combustion temperature below NOx formation threshold (2,500°F).",
    symptomsOfFailure: [
      "Check Engine Light (EGR codes P0400-P0409)",
      "Rough idle",
      "Engine hesitation or stumbling",
      "Failed emissions test",
      "Knocking or pinging under load",
      "Increased fuel consumption",
      "Poor acceleration"
    ],
    maintenanceInterval: "Can last 80,000-150,000 miles. Clean or replace as needed. Carbon buildup is common issue. Inspect during tune-ups.",
    averageCost: "$300-$600 (Parts: $150-$400, Labor: $100-$250). Cleaning service: $100-$200.",
    difficultyLevel: "Intermediate",
    relatedParts: ["EGR Cooler", "Intake Manifold", "Exhaust Manifold", "Mass Airflow Sensor"],
    safetyWarnings: "A stuck-open EGR valve causes rough idle and stalling. Stuck-closed increases NOx emissions and can cause engine knock, leading to damage."
  },
  
  // === HVAC SYSTEM ===
  "cabin air filter": {
    name: "Cabin Air Filter",
    category: "HVAC System",
    function: "Filters dust, pollen, pollution, and debris from air entering the vehicle through the HVAC system, improving air quality for passengers.",
    location: "Behind the glove box, under the dashboard, or under the hood near the windshield base.",
    howItWorks: "As outside air is drawn into the HVAC system, it passes through pleated filter media that traps particles. Some filters include activated charcoal to absorb odors and gases.",
    symptomsOfFailure: [
      "Reduced airflow from vents",
      "Musty or unpleasant odors",
      "Increased dust in cabin",
      "Windows fog up more easily",
      "Whistling noise from vents",
      "Excessive fan noise",
      "Allergy symptoms in vehicle"
    ],
    maintenanceInterval: "Every 12,000-15,000 miles or annually. More frequent in dusty or high-pollen areas.",
    averageCost: "$30-$70 (Parts: $15-$35, Labor: $15-$35 if not DIY). Very easy to replace yourself.",
    difficultyLevel: "Beginner",
    relatedParts: ["HVAC Blower Motor", "Evaporator Core", "Heater Core", "Fresh Air Intake"],
    safetyWarnings: "A severely clogged filter reduces defrost effectiveness, compromising visibility. Easy and inexpensive to replace - don't neglect it."
  },
  "ac compressor": {
    name: "A/C Compressor",
    category: "HVAC System",
    function: "Compresses and circulates refrigerant through the air conditioning system, enabling heat transfer that cools the cabin air.",
    location: "Mounted on the engine, driven by serpentine belt via electromagnetic clutch.",
    howItWorks: "When A/C is engaged, clutch engages compressor. It compresses low-pressure refrigerant gas into high-pressure, high-temperature gas and pumps it to the condenser. The compression process is essential for the refrigeration cycle.",
    symptomsOfFailure: [
      "No cold air from A/C",
      "A/C clutch not engaging",
      "Loud noise when A/C is on (grinding, squealing)",
      "Refrigerant leaks (oily residue on compressor)",
      "A/C works intermittently",
      "Burning smell when A/C operates",
      "Compressor seized"
    ],
    maintenanceInterval: "Can last 80,000-150,000+ miles. No routine maintenance except keeping system charged. Have A/C system serviced if performance declines.",
    averageCost: "$500-$1,200 (Parts: $300-$700, Labor: $200-$500). Includes refrigerant evacuation and recharge.",
    difficultyLevel: "Advanced",
    relatedParts: ["A/C Condenser", "A/C Evaporator", "Refrigerant", "Serpentine Belt", "A/C Clutch"],
    safetyWarnings: "A/C systems contain refrigerant under high pressure. Requires EPA-certified technician to service. Refrigerant is harmful to environment and can cause frostbite."
  },
  
  // === ADDITIONAL CRITICAL COMPONENTS ===
  "serpentine belt": {
    name: "Serpentine Belt (Drive Belt)",
    category: "Engine System",
    function: "Single continuous belt that drives multiple accessories: alternator, power steering pump, A/C compressor, water pump, and sometimes cooling fans.",
    location: "Front of the engine, wrapping around multiple pulleys including crankshaft pulley.",
    howItWorks: "As the engine's crankshaft rotates, it spins the serpentine belt via the crankshaft pulley. The ribbed belt engages pulleys on various accessories, transferring rotational power from the engine to operate all belt-driven components simultaneously.",
    symptomsOfFailure: [
      "Squealing or chirping noise from engine",
      "Battery warning light (alternator not charging)",
      "Overheating (water pump not turning)",
      "Power steering loss",
      "A/C not working",
      "Visible cracks, fraying, or glazing on belt",
      "Belt completely broken (all accessories fail)"
    ],
    maintenanceInterval: "Every 50,000-100,000 miles. Inspect every oil change for wear, cracks, and proper tension.",
    averageCost: "$100-$250 (Parts: $25-$75, Labor: $75-$175). Multiple belts cost more.",
    difficultyLevel: "Beginner",
    relatedParts: ["Belt Tensioner", "Idler Pulleys", "Alternator", "Water Pump", "Power Steering Pump"],
    safetyWarnings: "A broken serpentine belt causes immediate loss of alternator, power steering, and water pump, leading to dead battery, hard steering, and overheating. Inspect regularly."
  },
  "pcv valve": {
    name: "PCV Valve (Positive Crankcase Ventilation)",
    category: "Engine System",
    function: "Vents harmful crankcase gases (blow-by gases) back into the intake manifold for re-combustion, preventing pressure buildup and reducing emissions.",
    location: "Installed in valve cover or intake manifold, connected via hose to the intake system.",
    howItWorks: "One-way valve uses engine vacuum to draw blow-by gases (fuel vapors and combustion gases that escape past piston rings) from crankcase back into intake manifold. At high vacuum (idle), valve restricts flow. At low vacuum (acceleration), valve opens more.",
    symptomsOfFailure: [
      "Rough idle or stalling",
      "Increased oil consumption",
      "Oil leaks at gaskets and seals",
      "Whistling or hissing noise",
      "Poor fuel economy",
      "Check Engine Light",
      "Moisture or sludge in engine"
    ],
    maintenanceInterval: "Every 30,000-60,000 miles. Inexpensive part that's often neglected.",
    averageCost: "$30-$80 (Parts: $10-$30, Labor: $20-$50). Very simple replacement.",
    difficultyLevel: "Beginner",
    relatedParts: ["Valve Cover", "Intake Manifold", "PCV Hose", "Oil Separator"],
    safetyWarnings: "A stuck PCV valve causes crankcase pressure that can blow out gaskets and seals, leading to major oil leaks. Inexpensive part - replace on schedule."
  },
  "wheel bearing": {
    name: "Wheel Bearing",
    category: "Suspension & Steering",
    function: "Allows wheels to rotate smoothly with minimal friction while supporting the vehicle's weight and handling lateral and radial loads.",
    location: "Inside the wheel hub assembly, one bearing per wheel.",
    howItWorks: "Precision ball or roller bearings in a race allow the wheel hub to rotate around the axle or spindle. Sealed bearings are pre-lubricated and protected from contamination. They handle axial and radial loads during driving, turning, and braking.",
    symptomsOfFailure: [
      "Grinding or humming noise from wheel area",
      "Noise that increases with vehicle speed",
      "Wheel wobble or excessive play",
      "ABS warning light",
      "Uneven tire wear",
      "Steering wheel vibration",
      "Wheel feels loose when jacked up"
    ],
    maintenanceInterval: "Can last 80,000-150,000+ miles. No routine maintenance on sealed bearings. Replace when faulty. Serviceable bearings need periodic greasing.",
    averageCost: "$250-$600 per wheel (Parts: $100-$300, Labor: $150-$300).",
    difficultyLevel: "Intermediate",
    relatedParts: ["Wheel Hub", "CV Axle", "Brake Rotor", "ABS Sensor"],
    safetyWarnings: "A failed wheel bearing can cause wheel to seize or separate, leading to loss of control. Address grinding noises immediately. Do not ignore."
  },
  "mass airflow sensor": {
    name: "Mass Airflow Sensor (MAF)",
    category: "Engine System",
    function: "Measures the mass of air entering the engine so the ECU can calculate the correct amount of fuel to inject for optimal combustion.",
    location: "In the air intake tube between the air filter and throttle body.",
    howItWorks: "Hot-wire or hot-film sensor measures air mass (not just volume) flowing into engine. As air passes over heated element, it cools the element. The current needed to maintain element temperature correlates to air mass. ECU uses this data with O2 sensors to determine fuel injection.",
    symptomsOfFailure: [
      "Check Engine Light (MAF codes P0100-P0104)",
      "Rough idle or stalling",
      "Difficulty starting",
      "Hesitation or jerking during acceleration",
      "Black smoke from exhaust",
      "Poor fuel economy",
      "Failed emissions test"
    ],
    maintenanceInterval: "Can last 100,000-150,000+ miles. No routine maintenance except keeping air filter clean. Clean sensor with MAF cleaner if contaminated.",
    averageCost: "$250-$450 (Parts: $150-$350, Labor: $50-$100). Easy to replace.",
    difficultyLevel: "Beginner",
    relatedParts: ["Air Filter", "Throttle Body", "Oxygen Sensors", "Fuel Injectors", "ECU"],
    safetyWarnings: "Never touch MAF sensor element with fingers or tools - it's extremely delicate. Use only MAF-specific cleaner, never other solvents."
  },
  "throttle body": {
    name: "Throttle Body",
    category: "Engine System",
    function: "Controls the amount of air entering the engine based on accelerator pedal position, regulating engine power and speed.",
    location: "Between the air intake system and intake manifold, directly after the mass airflow sensor.",
    howItWorks: "Electronic throttle control (drive-by-wire): ECU controls a motor that opens/closes a butterfly valve based on pedal position, engine load, and other factors. Older mechanical: cable directly connects pedal to throttle plate. Opening increases airflow, which ECU matches with proportional fuel.",
    symptomsOfFailure: [
      "Check Engine Light (throttle codes)",
      "Rough or high idle",
      "Poor acceleration or hesitation",
      "Stalling when coming to a stop",
      "Reduced fuel economy",
      "Limited engine power (limp mode)",
      "Surging at steady speeds"
    ],
    maintenanceInterval: "Clean every 30,000-75,000 miles if carbon buildup occurs. Can last lifetime of vehicle if maintained.",
    averageCost: "Cleaning: $150-$300. Replacement: $400-$800 (Parts: $250-$500, Labor: $150-$300).",
    difficultyLevel: "Beginner",
    relatedParts: ["Mass Airflow Sensor", "Intake Manifold", "Idle Air Control Valve", "Accelerator Pedal Position Sensor"],
    safetyWarnings: "Electronic throttle issues can cause unexpected acceleration or deceleration. Address Check Engine Light immediately. Some failures trigger limp mode."
  }
};

const searchTermMapping: Record<string, string> = {
  // Exhaust & Emissions
  "cat": "catalytic converter",
  "converter": "catalytic converter",
  "o2": "oxygen sensor",
  "o2 sensor": "oxygen sensor",
  "egr": "egr valve",
  
  // Brake System
  "brakes": "brake pads",
  "pads": "brake pads",
  "rotors": "brake rotors",
  "discs": "brake rotors",
  "calipers": "brake calipers",
  
  // Engine System
  "oil": "engine oil",
  "filter": "oil filter",
  "timing": "timing belt",
  "belt": "serpentine belt",
  "drive belt": "serpentine belt",
  "air": "air filter",
  "plugs": "spark plugs",
  "ignition": "spark plugs",
  "coil": "ignition coil",
  "pcv": "pcv valve",
  "maf": "mass airflow sensor",
  "throttle": "throttle body",
  
  // Fuel System
  "fuel": "fuel pump",
  "injectors": "fuel injectors",
  
  // Cooling System
  "pump": "water pump",
  "cooling": "radiator",
  "hoses": "radiator hoses",
  "coolant": "radiator",
  
  // Transmission & Drivetrain
  "transmission": "transmission fluid",
  "cv": "cv joints",
  "diff": "differential",
  
  // Suspension & Steering
  "shocks": "shock absorbers",
  "suspension": "shock absorbers",
  "ball joint": "ball joints",
  "tie rod": "tie rods",
  "steering": "power steering pump",
  
  // Electrical
  "alternator": "alternator",
  "starter": "starter motor",
  "battery": "battery",
  
  // HVAC
  "ac": "ac compressor",
  "air conditioning": "ac compressor",
  "cabin filter": "cabin air filter",
  
  // General
  "sensor": "oxygen sensor",
  "wheel": "wheel bearing"
};

export default function PartsEncyclopedia() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPart, setSelectedPart] = useState<PartInfo | null>(null);

  const handleSearch = () => {
    const query = searchQuery.toLowerCase().trim();
    const partKey = searchTermMapping[query] || query;
    const part = partsDatabase[partKey];
    
    if (part) {
      setSelectedPart(part);
    } else {
      setSelectedPart(null);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const getDifficultyColor = (level: string) => {
    switch (level) {
      case "Beginner":
        return "bg-green-500/10 text-green-500 border-green-500/20";
      case "Intermediate":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      case "Advanced":
        return "bg-red-500/10 text-red-500 border-red-500/20";
      default:
        return "bg-primary/10 text-primary border-primary/20";
    }
  };

  // Group parts by category
  const partsByCategory = Object.entries(partsDatabase).reduce((acc, [key, part]) => {
    const category = part.category;
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push({ key, part });
    return acc;
  }, {} as Record<string, Array<{ key: string; part: PartInfo }>>);

  // Define category order for consistent display
  const categoryOrder = [
    "Engine System",
    "Fuel System",
    "Ignition System",
    "Transmission & Drivetrain",
    "Brake System",
    "Suspension & Steering",
    "Electrical & Charging System",
    "Cooling System",
    "Exhaust & Emissions System",
    "HVAC System"
  ];

  const sortedCategories = categoryOrder.filter(cat => partsByCategory[cat]);

  return (
    <div className="container mx-auto p-6 max-w-6xl space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-lg bg-primary/10">
            <BookOpen className="h-8 w-8 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Parts Encyclopedia</h1>
            <p className="text-muted-foreground">Learn about every car part and system</p>
          </div>
        </div>
      </div>

      {/* Search Card */}
      <Card className="p-6 glass border-primary/20">
        <div className="space-y-4">
          <div className="flex gap-2">
            <Input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Search for a car part (e.g., catalytic converter, brake pads, alternator)..."
              className="flex-1"
              data-testid="input-part-search"
            />
            <Button onClick={handleSearch} data-testid="button-search-part">
              <Search className="h-4 w-4" />
            </Button>
          </div>
          
          {/* Browse by Category */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold">Browse by System:</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
              {sortedCategories.map((category) => (
                <div key={category} className="space-y-2">
                  <h4 className="text-xs font-medium text-primary">{category}</h4>
                  <div className="flex flex-col gap-1">
                    {partsByCategory[category].map(({ key, part }) => (
                      <Button
                        key={key}
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSearchQuery(key);
                          setSelectedPart(part);
                        }}
                        className="text-xs justify-start h-auto py-1 px-2"
                        data-testid={`button-part-${key.replace(/\s/g, '-')}`}
                      >
                        {part.name}
                      </Button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Part Details */}
      {selectedPart ? (
        <div className="space-y-4">
          {/* Part Header */}
          <Card className="p-6 glass border-primary/20">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2">
                <h2 className="text-2xl font-bold">{selectedPart.name}</h2>
                <Badge variant="outline" className="text-xs">
                  {selectedPart.category}
                </Badge>
              </div>
              <Badge className={getDifficultyColor(selectedPart.difficultyLevel)}>
                <Wrench className="h-3 w-3 mr-1" />
                {selectedPart.difficultyLevel}
              </Badge>
            </div>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Function */}
            <Card className="p-6 glass">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">Function / What It Does</h3>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{selectedPart.function}</p>
              </div>
            </Card>

            {/* Location */}
            <Card className="p-6 glass">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">Location in Vehicle</h3>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{selectedPart.location}</p>
              </div>
            </Card>

            {/* How It Works */}
            <Card className="p-6 glass lg:col-span-2">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-purple-500" />
                  <h3 className="font-semibold">How It Works</h3>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{selectedPart.howItWorks}</p>
              </div>
            </Card>

            {/* Symptoms of Failure */}
            <Card className="p-6 glass">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                  <h3 className="font-semibold">Symptoms of Failure</h3>
                </div>
                <ul className="space-y-2">
                  {selectedPart.symptomsOfFailure.map((symptom, idx) => (
                    <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                      <span className="text-destructive mt-1">•</span>
                      <span>{symptom}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Card>

            {/* Maintenance Interval */}
            <Card className="p-6 glass">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-chart-2" />
                  <h3 className="font-semibold">Maintenance Interval</h3>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{selectedPart.maintenanceInterval}</p>
              </div>
            </Card>

            {/* Cost */}
            <Card className="p-6 glass">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-green-500" />
                  <h3 className="font-semibold">Average Cost</h3>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{selectedPart.averageCost}</p>
              </div>
            </Card>

            {/* Related Parts */}
            <Card className="p-6 glass">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <LinkIcon className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">Related Parts / Systems</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedPart.relatedParts.map((part, idx) => (
                    <Badge key={idx} variant="outline" className="text-xs">
                      {part}
                    </Badge>
                  ))}
                </div>
              </div>
            </Card>

            {/* Safety Warnings */}
            {selectedPart.safetyWarnings && (
              <Card className="p-6 glass lg:col-span-2 border-destructive/30 bg-destructive/5">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-destructive" />
                    <h3 className="font-semibold text-destructive">Safety Warnings</h3>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{selectedPart.safetyWarnings}</p>
                </div>
              </Card>
            )}
          </div>
        </div>
      ) : searchQuery && (
        <Card className="p-8 glass text-center">
          <div className="space-y-2">
            <BookOpen className="h-12 w-12 text-muted-foreground mx-auto" />
            <h3 className="font-semibold">Part Not Found</h3>
            <p className="text-sm text-muted-foreground">
              We couldn't find information for "{searchQuery}". Try searching for common parts like brake pads, alternator, or catalytic converter.
            </p>
          </div>
        </Card>
      )}

      {!selectedPart && !searchQuery && (
        <Card className="p-8 glass text-center">
          <div className="space-y-2">
            <BookOpen className="h-12 w-12 text-muted-foreground mx-auto" />
            <h3 className="font-semibold">Start Exploring</h3>
            <p className="text-sm text-muted-foreground">
              Search for any car part above to learn about its function, location, symptoms of failure, and maintenance recommendations.
            </p>
          </div>
        </Card>
      )}
    </div>
  );
}
