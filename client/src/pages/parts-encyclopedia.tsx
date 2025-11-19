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
  },
  
  // === ADDITIONAL ENGINE SYSTEM COMPONENTS ===
  "engine block": {
    name: "Engine Block",
    category: "Engine System",
    function: "The main structural foundation of the engine that houses cylinders, pistons, crankshaft, and other critical components. Provides mounting points and passages for coolant and oil circulation.",
    location: "Central core of the engine, largest single component in the engine bay.",
    howItWorks: "Cast iron or aluminum structure with precision-machined cylinder bores. Houses pistons that move up and down, contains coolant jackets for temperature control, and oil galleries for lubrication. All major engine components attach to or operate within the block.",
    symptomsOfFailure: [
      "Coolant or oil leaking from block",
      "Overheating",
      "Loss of compression in cylinders",
      "Knocking or tapping noises",
      "White smoke from exhaust (cracked block)",
      "Mixing of coolant and oil",
      "Catastrophic engine failure"
    ],
    maintenanceInterval: "Designed to last the lifetime of the vehicle (200,000+ miles) with proper maintenance. Regular oil changes and cooling system maintenance prevent issues.",
    averageCost: "Block repair/replacement: $2,500-$8,000+ (Parts: $1,000-$4,000, Labor: $1,500-$4,000+). Often more cost-effective to replace entire engine.",
    difficultyLevel: "Advanced",
    relatedParts: ["Pistons", "Crankshaft", "Camshaft", "Head Gasket", "Engine Mounts", "Oil Pan"],
    safetyWarnings: "CRITICAL: A cracked engine block causes coolant-oil mixing, leading to complete engine failure. External cracks leak coolant, causing overheating and severe damage."
  },
  "pistons": {
    name: "Pistons",
    category: "Engine System",
    function: "Convert combustion pressure into linear motion, transferring force to the crankshaft via connecting rods to create rotational power.",
    location: "Inside the cylinder bores of the engine block, one piston per cylinder.",
    howItWorks: "Aluminum pistons move up and down in cylinders. Piston rings seal compression and control oil. During combustion, expanding gases push piston down (power stroke), rotating the crankshaft. Piston travels up to compress air-fuel mixture, then down on exhaust stroke.",
    symptomsOfFailure: [
      "Excessive blue smoke from exhaust (oil burning)",
      "Loss of power and acceleration",
      "Loud knocking or slapping noise",
      "High oil consumption",
      "Poor compression test results",
      "Rough idle or misfires",
      "Metal particles in engine oil"
    ],
    maintenanceInterval: "Should last 150,000-300,000+ miles with proper maintenance. Critical: regular oil changes and avoiding overheating or detonation.",
    averageCost: "Piston replacement: $2,000-$5,000+ (Parts: $400-$1,500 for set, Labor: $1,500-$3,500+). Requires engine disassembly.",
    difficultyLevel: "Advanced",
    relatedParts: ["Piston Rings", "Connecting Rods", "Crankshaft", "Cylinder Head", "Engine Oil"],
    safetyWarnings: "Broken piston causes catastrophic engine damage. Detonation (knocking) from low-octane fuel or overheating can crack pistons. Never ignore engine knock."
  },
  "crankshaft": {
    name: "Crankshaft",
    category: "Engine System",
    function: "Converts the up-and-down (linear) motion of pistons into rotational motion to drive the transmission and ultimately the wheels.",
    location: "Bottom of the engine block, supported by main bearings, connected to pistons via connecting rods.",
    howItWorks: "Forged steel shaft with offset journals (throws) for each cylinder. As pistons push down, they rotate the crankshaft via connecting rods. The crankshaft's front drives accessories via pulleys, and rear connects to transmission via flywheel or flexplate.",
    symptomsOfFailure: [
      "Deep knocking noise from bottom of engine",
      "Severe vibration",
      "Low oil pressure",
      "Metal shavings in oil",
      "Engine seizes or won't turn over",
      "Check Engine Light (misfire codes)",
      "Oil leaks from crankshaft seals"
    ],
    maintenanceInterval: "Designed to last 200,000-300,000+ miles with proper oil changes. Bearings may need replacement at 150,000-200,000 miles in high-mileage engines.",
    averageCost: "Crankshaft replacement: $3,000-$7,000+ (Parts: $500-$2,500, Labor: $2,000-$5,000+). Often requires complete engine rebuild.",
    difficultyLevel: "Advanced",
    relatedParts: ["Pistons", "Connecting Rods", "Main Bearings", "Crankshaft Seals", "Flywheel"],
    safetyWarnings: "Crankshaft bearing failure causes complete engine seizure. Maintain proper oil level and quality. Metal-on-metal contact leads to catastrophic damage within minutes."
  },
  "camshaft": {
    name: "Camshaft",
    category: "Engine System",
    function: "Opens and closes engine valves at precise times to control intake of air-fuel mixture and exhaust of combustion gases.",
    location: "Overhead cam (OHC): cylinder head. Pushrod design: inside engine block. DOHC engines have two camshafts per cylinder bank.",
    howItWorks: "Shaft with precisely shaped lobes (cams) that push on valve lifters, rocker arms, or directly on valves. Driven by timing belt or chain at half crankshaft speed (2:1 ratio). Cam profiles determine valve lift, duration, and timing for optimal engine performance.",
    symptomsOfFailure: [
      "Ticking or tapping noise from top of engine",
      "Rough idle or poor performance",
      "Reduced power and acceleration",
      "Check Engine Light (cam position codes)",
      "Engine won't start",
      "Backfiring or misfires",
      "Failed emissions test"
    ],
    maintenanceInterval: "Should last 200,000+ miles with proper oil changes. Timing belt/chain and tensioners critical for camshaft longevity.",
    averageCost: "$1,500-$4,000 (Parts: $300-$1,500, Labor: $1,000-$2,500). DOHC engines cost more (dual cams).",
    difficultyLevel: "Advanced",
    relatedParts: ["Timing Belt/Chain", "Valve Lifters", "Rocker Arms", "Cam Position Sensor", "Valves"],
    safetyWarnings: "Worn cam lobes cause valve timing issues, reducing performance and efficiency. In interference engines, timing failure causes valve-piston contact and severe damage."
  },
  "head gasket": {
    name: "Head Gasket",
    category: "Engine System",
    function: "Seals the junction between cylinder head and engine block, preventing leakage of combustion gases, coolant, and oil while withstanding extreme pressure and temperature.",
    location: "Sandwiched between the cylinder head and engine block, forming a critical seal.",
    howItWorks: "Multi-layer steel (MLS) or composite gasket with precisely engineered compression characteristics. Seals combustion chambers (2,000+ PSI), coolant passages, and oil galleries. Must expand/contract with engine temperature while maintaining seal.",
    symptomsOfFailure: [
      "White smoke from exhaust (coolant burning)",
      "Overheating without visible leaks",
      "Coolant loss or milky oil (coolant-oil mixing)",
      "External coolant or oil leaks from head/block junction",
      "Loss of engine power",
      "Rough idle or misfires",
      "Bubbles in coolant reservoir"
    ],
    maintenanceInterval: "Should last 100,000-200,000+ miles. Failure often caused by overheating. No routine maintenance - replace only when failed.",
    averageCost: "$1,200-$3,000 (Parts: $100-$400, Labor: $1,000-$2,500). Includes head resurfacing. V-engines cost more.",
    difficultyLevel: "Advanced",
    relatedParts: ["Cylinder Head", "Engine Block", "Head Bolts", "Coolant", "Timing Components"],
    safetyWarnings: "CRITICAL: Never ignore overheating - it's the primary cause of head gasket failure. Continued driving with blown gasket causes severe engine damage, warped heads, and potential complete failure."
  },
  "engine mounts": {
    name: "Engine Mounts (Motor Mounts)",
    category: "Engine System",
    function: "Securely attach the engine to the vehicle frame while isolating vibration and movement from reaching the cabin and chassis.",
    location: "Between engine/transmission and frame/subframe. Typically 3-4 mounts total (front, rear, and side positions).",
    howItWorks: "Rubber and metal construction with internal hydraulic fluid chambers (hydraulic mounts). Absorbs engine vibration while keeping engine properly positioned. Allows slight movement during acceleration/deceleration while preventing excessive motion.",
    symptomsOfFailure: [
      "Excessive engine movement when accelerating",
      "Clunking noise during gear changes",
      "Vibration through steering wheel or cabin",
      "Visible engine sagging or misalignment",
      "Difficulty shifting gears (manual transmission)",
      "Cracked or separated rubber visible on mount",
      "Fluid leaking from hydraulic mounts"
    ],
    maintenanceInterval: "Typically last 60,000-100,000 miles. Inspect annually for cracks, separation, or fluid leaks.",
    averageCost: "$200-$600 per mount (Parts: $50-$250, Labor: $100-$350). Full set replacement: $600-$1,500.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Transmission Mounts", "Subframe", "Engine Block", "Torque Strut"],
    safetyWarnings: "Broken engine mounts allow excessive engine movement that can damage other components, hoses, and wiring. Can affect drivability and cause transmission damage."
  },
  "oil pump": {
    name: "Oil Pump",
    category: "Engine System",
    function: "Circulates engine oil under pressure to lubricate bearings, pistons, camshaft, and other moving parts, preventing metal-on-metal contact and engine damage.",
    location: "Inside the engine, typically driven by the crankshaft. Draws oil from oil pan via pickup tube.",
    howItWorks: "Gear-type or rotor-type pump creates pressure (20-60 PSI at operating temp). As crankshaft rotates, it drives the pump which pulls oil through pickup screen, pushes through filter, then distributes via galleries to all engine components requiring lubrication.",
    symptomsOfFailure: [
      "Low oil pressure warning light",
      "Engine knocking or ticking",
      "Overheating engine",
      "Loss of power",
      "Metal noise from engine",
      "Oil pressure gauge reading low",
      "Engine seizure (complete failure)"
    ],
    maintenanceInterval: "Should last 100,000-200,000+ miles with regular oil changes. Failure often from lack of maintenance or debris ingestion.",
    averageCost: "$500-$1,500 (Parts: $100-$500, Labor: $400-$1,000). Requires significant engine disassembly.",
    difficultyLevel: "Advanced",
    relatedParts: ["Oil Pan", "Oil Filter", "Engine Oil", "Oil Pressure Sensor", "Pickup Tube"],
    safetyWarnings: "CRITICAL: Oil pump failure causes immediate catastrophic engine damage. Never drive with oil pressure warning light on. Engine can seize within minutes without proper oil pressure."
  },
  
  // === ADDITIONAL COOLING SYSTEM COMPONENTS ===
  "cooling fans": {
    name: "Cooling Fans (Radiator Fans)",
    category: "Cooling System",
    function: "Draw air through the radiator to dissipate heat when vehicle speed is insufficient for natural airflow, preventing engine overheating.",
    location: "Mounted behind the radiator (puller design) or in front (pusher design). Most modern vehicles use electric fans.",
    howItWorks: "ECU-controlled electric motor(s) activate when coolant temperature reaches threshold or when AC is on. Blade design pulls air through radiator fins. Dual-fan systems provide higher cooling capacity. Older vehicles use belt-driven mechanical fans with thermostatic clutches.",
    symptomsOfFailure: [
      "Engine overheating at idle or low speeds",
      "Normal temperature at highway speeds",
      "AC performance poor at idle",
      "Fan doesn't turn on when AC engaged",
      "Fan runs constantly",
      "Loud grinding or squealing noise",
      "Blown fuse for cooling fan circuit"
    ],
    maintenanceInterval: "Electric fans: 80,000-100,000+ miles. Inspect for damage and proper operation annually. Fan clutch (mechanical): 100,000-150,000 miles.",
    averageCost: "Electric fan assembly: $200-$600 (Parts: $100-$400, Labor: $100-$250). Fan clutch: $150-$400.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Radiator", "Coolant Temperature Sensor", "Fan Relay", "Thermostat"],
    safetyWarnings: "Do not reach near fan with engine running - electric fans can activate without warning even when engine is hot but off. A failed fan causes overheating which leads to engine damage."
  },
  "fan clutch": {
    name: "Fan Clutch",
    category: "Cooling System",
    function: "In mechanical fan systems, regulates fan speed based on engine temperature using a thermostatic coupling, improving fuel economy and reducing noise.",
    location: "Between the water pump pulley and cooling fan on engines with belt-driven fans.",
    howItWorks: "Viscous fluid-filled clutch uses bi-metallic spring that responds to temperature. When cold, clutch disengages allowing fan to freewheel. As temperature rises, spring opens valve releasing fluid to engage clutch, spinning fan faster for increased cooling.",
    symptomsOfFailure: [
      "Loud roaring noise from engine bay (locked-up clutch)",
      "Engine overheating (failed clutch won't engage)",
      "Poor fuel economy from constant fan engagement",
      "Visible fluid leak from clutch",
      "Fan wobbles or has excessive play",
      "No resistance when fan is spun by hand (engine off)"
    ],
    maintenanceInterval: "Typically lasts 100,000-150,000 miles. Test annually by checking resistance when spinning fan with engine off and cold.",
    averageCost: "$150-$400 (Parts: $75-$250, Labor: $75-$200).",
    difficultyLevel: "Intermediate",
    relatedParts: ["Water Pump", "Serpentine Belt", "Cooling Fan", "Radiator"],
    safetyWarnings: "A locked-up fan clutch puts excessive load on water pump bearings, causing premature failure. Failed engagement causes overheating and potential engine damage."
  },
  "heater core": {
    name: "Heater Core",
    category: "Cooling System",
    function: "Small radiator inside the dashboard that uses hot engine coolant to heat the vehicle cabin when heating is requested.",
    location: "Behind the dashboard, inside the HVAC housing, usually on passenger side.",
    howItWorks: "Hot coolant from engine flows through heater core tubes. When heat is requested, blend door opens allowing blower motor to push cabin air through the core fins. Air picks up heat and distributes through vents. Heater control valve regulates coolant flow to core.",
    symptomsOfFailure: [
      "No heat from vents or weak heating",
      "Sweet smell inside cabin (coolant)",
      "Foggy windshield with oily film",
      "Coolant loss without visible external leaks",
      "Wet passenger-side carpet",
      "Windows fog up quickly",
      "Overheating (if core clogged)"
    ],
    maintenanceInterval: "Can last 100,000-200,000+ miles. No routine maintenance. Flush cooling system per schedule helps prevent clogging.",
    averageCost: "$500-$1,500 (Parts: $100-$400, Labor: $400-$1,200). Labor intensive - requires dashboard removal.",
    difficultyLevel: "Advanced",
    relatedParts: ["Heater Core Hoses", "Heater Control Valve", "Blower Motor", "Thermostat", "Coolant"],
    safetyWarnings: "Leaking heater core exposes passengers to hot coolant vapors which can cause respiratory irritation. Coolant in cabin is slippery and toxic. Replace promptly."
  },
  
  // === ADDITIONAL FUEL SYSTEM COMPONENTS ===
  "evap system": {
    name: "EVAP System (Evaporative Emission Control)",
    category: "Fuel System",
    function: "Captures fuel vapors from the fuel tank and prevents them from escaping to the atmosphere, then routes them to the engine for combustion.",
    location: "Components distributed between fuel tank and engine: charcoal canister (near tank), purge valve (engine bay), vent valve (at tank).",
    howItWorks: "Fuel vapors collect in sealed tank, flow through vent valve to charcoal canister where they're stored. When engine runs, purge valve opens allowing engine vacuum to draw vapors from canister into intake manifold for combustion. System prevents fuel vapor emissions while allowing tank venting.",
    symptomsOfFailure: [
      "Check Engine Light (EVAP codes P0440-P0461)",
      "Fuel smell near vehicle",
      "Hissing sound when opening gas cap",
      "Difficulty refueling (slow or nozzle keeps clicking off)",
      "Poor fuel economy",
      "Rough idle",
      "Failed emissions test"
    ],
    maintenanceInterval: "Components can last 100,000+ miles. Inspect for leaks and damage during service. Purge valve typically replaced at 80,000-120,000 miles.",
    averageCost: "Purge valve: $100-$250. Vent valve: $150-$350. Canister: $200-$600. Leak diagnosis: $100-$300.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Purge Valve", "Charcoal Canister", "Fuel Tank", "Gas Cap", "Fuel Tank Pressure Sensor"],
    safetyWarnings: "EVAP system failures can cause fuel smell and vapor accumulation. While not immediately dangerous, prolonged exposure to fuel vapors is harmful. Failed system increases emissions significantly."
  },
  "purge valve": {
    name: "Purge Valve (EVAP Purge Solenoid)",
    category: "Fuel System",
    function: "Controls the flow of fuel vapors from the charcoal canister to the engine intake manifold for combustion.",
    location: "Mounted in engine bay, typically on or near the intake manifold, connected to charcoal canister via vacuum line.",
    howItWorks: "Electrically controlled solenoid valve. ECU commands valve to open when conditions are right (engine warm, under load). Vacuum from intake draws stored fuel vapors from canister through purge valve into manifold. Closed during idle and when engine is off.",
    symptomsOfFailure: [
      "Check Engine Light (P0441, P0443, P0445, P0446 codes)",
      "Rough idle or stalling",
      "Poor fuel economy",
      "Difficulty starting",
      "Strong fuel smell",
      "Failed emissions test",
      "Valve stuck open: lean condition codes"
    ],
    maintenanceInterval: "Typically lasts 80,000-120,000 miles. No routine maintenance. Replace when faulty.",
    averageCost: "$100-$250 (Parts: $50-$150, Labor: $50-$150). Easily accessible on most vehicles.",
    difficultyLevel: "Beginner",
    relatedParts: ["Charcoal Canister", "EVAP System", "Intake Manifold", "Fuel Tank Pressure Sensor"],
    safetyWarnings: "A stuck-open purge valve causes lean running and potential engine damage. Stuck-closed valve allows pressure buildup in fuel system, affecting refueling and emissions."
  },
  "charcoal canister": {
    name: "Charcoal Canister (EVAP Canister)",
    category: "Fuel System",
    function: "Stores fuel vapors from the fuel tank using activated charcoal until the engine is ready to burn them.",
    location: "Usually mounted under vehicle near fuel tank or in rear wheel well area.",
    howItWorks: "Sealed container filled with activated charcoal (highly porous carbon). Fuel vapors from tank enter canister where charcoal absorbs and holds them. When purge valve opens, fresh air enters through vent valve while vacuum draws vapors out through purge line to engine. Charcoal releases vapors and is ready for next cycle.",
    symptomsOfFailure: [
      "Check Engine Light (EVAP codes)",
      "Strong fuel smell",
      "Fuel leak odor without visible leak",
      "Difficulty filling gas tank",
      "Poor fuel economy",
      "Rough idle",
      "Saturated canister rattles when shaken"
    ],
    maintenanceInterval: "Can last 100,000-150,000+ miles. No routine maintenance. Contamination from overfilling tank or liquid fuel entry reduces lifespan.",
    averageCost: "$200-$600 (Parts: $100-$400, Labor: $100-$300).",
    difficultyLevel: "Intermediate",
    relatedParts: ["Purge Valve", "Vent Valve", "Fuel Tank", "EVAP Hoses"],
    safetyWarnings: "Never overfill fuel tank - liquid fuel entering canister damages charcoal. Saturated canister causes emissions and drivability issues. Fuel smell indicates vapor leakage."
  },
  
  // === ADDITIONAL EXHAUST SYSTEM COMPONENTS ===
  "resonator": {
    name: "Resonator",
    category: "Exhaust & Emissions System",
    function: "Works with the muffler to reduce specific frequency ranges of exhaust noise, particularly droning or humming sounds.",
    location: "In the exhaust system between the catalytic converter and muffler, typically mid-vehicle under the floor.",
    howItWorks: "Straight-through design with perforated inner tube surrounded by sound-absorbing material. Unlike mufflers which use chambers and baffles, resonators use acoustic principles to cancel specific sound frequencies. Allows exhaust flow with minimal restriction while targeting problem frequencies.",
    symptomsOfFailure: [
      "Increased exhaust drone or humming at certain RPMs",
      "Louder exhaust note overall",
      "Rattling from exhaust system",
      "Visible rust holes or damage",
      "Failed emissions test (if causing leak)",
      "Exhaust smell in cabin"
    ],
    maintenanceInterval: "Typically lasts 60,000-100,000 miles depending on climate and driving conditions. Rust belt areas experience shorter lifespan. No routine maintenance.",
    averageCost: "$150-$400 (Parts: $75-$200, Labor: $75-$250).",
    difficultyLevel: "Intermediate",
    relatedParts: ["Muffler", "Catalytic Converter", "Exhaust Pipes", "Exhaust Hangers"],
    safetyWarnings: "Exhaust leaks before the catalytic converter reduce emissions control. Any exhaust leak can allow carbon monoxide into cabin through body openings. Address promptly."
  },
  
  // === ADDITIONAL BRAKE SYSTEM COMPONENTS ===
  "abs sensors": {
    name: "Wheel Speed Sensors (ABS Sensors)",
    category: "Brake System",
    function: "Monitor individual wheel speeds and send data to the ABS module to detect wheel lock-up during braking, enabling anti-lock brake function.",
    location: "One sensor per wheel, mounted near the brake rotor or axle, reading a toothed reluctor ring.",
    howItWorks: "Magnetic or Hall-effect sensor generates electrical signal proportional to wheel rotation speed. ABS module continuously monitors all four sensors (50-100 times per second). When one wheel decelerates faster than others (impending lock-up), ABS modulates brake pressure to that wheel.",
    symptomsOfFailure: [
      "ABS warning light illuminated",
      "Traction control light on",
      "Speedometer not working or erratic",
      "ABS system non-functional",
      "Check Engine Light (speed sensor codes)",
      "Cruise control doesn't work",
      "Pulsating brake pedal during normal braking"
    ],
    maintenanceInterval: "Can last 100,000-150,000+ miles. Inspect during brake service. Clean reluctor ring and sensor tip to prevent false signals.",
    averageCost: "$150-$350 per sensor (Parts: $50-$150, Labor: $75-$200).",
    difficultyLevel: "Intermediate",
    relatedParts: ["ABS Module", "Wheel Bearing", "Brake Rotors", "Tone Ring/Reluctor"],
    safetyWarnings: "Failed ABS sensor disables anti-lock braking and stability control. While regular brakes still work, emergency braking effectiveness is reduced, especially on slippery surfaces."
  },
  "proportioning valve": {
    name: "Proportioning Valve (Brake Proportioning Valve)",
    category: "Brake System",
    function: "Regulates brake pressure distribution between front and rear brakes to prevent rear wheel lock-up during hard braking.",
    location: "Inline with rear brake lines, typically mounted on frame rail, firewall, or master cylinder.",
    howItWorks: "Mechanical valve uses spring and piston to limit brake pressure to rear wheels above a certain threshold. During normal braking, pressure is equal. During hard braking, valve restricts rear pressure because weight transfers forward. Prevents rear lock-up while maintaining maximum front braking.",
    symptomsOfFailure: [
      "Rear wheels lock up easily during braking",
      "Front brakes doing most of the work (premature front pad wear)",
      "Longer stopping distances",
      "Vehicle instability during hard braking",
      "Brake warning light on",
      "Uneven brake pad wear (fronts wear much faster)"
    ],
    maintenanceInterval: "Typically lasts the life of the vehicle. No routine maintenance. Replace if failed or during brake system overhaul.",
    averageCost: "$100-$300 (Parts: $50-$150, Labor: $50-$200). Requires brake system bleeding.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Master Cylinder", "Brake Lines", "Rear Brake Components", "Brake Fluid"],
    safetyWarnings: "Improper brake bias causes reduced braking effectiveness or premature rear lock-up, both dangerous conditions. Rear lock-up can cause loss of control, especially in wet conditions."
  },
  
  // === ADDITIONAL SUSPENSION SYSTEM COMPONENTS ===
  "sway bar links": {
    name: "Sway Bar Links (Stabilizer Links)",
    category: "Suspension & Steering",
    function: "Connect the sway bar to the suspension components (struts or control arms), transferring forces to reduce body roll during cornering.",
    location: "One link at each end of the front and rear sway bars, connecting bar to strut housing or control arm.",
    howItWorks: "Short links with ball joints or bushings at each end. During cornering, outside suspension compresses while inside extends. Sway bar resists this twisting motion via the links, reducing body lean and improving handling stability.",
    symptomsOfFailure: [
      "Clunking or rattling noise over bumps",
      "Knocking sound during turns",
      "Excessive body roll in corners",
      "Uneven tire wear",
      "Poor handling or loose steering feel",
      "Visible torn boots or loose connections"
    ],
    maintenanceInterval: "Typically last 50,000-100,000 miles. Inspect during alignment and suspension service. Replace in pairs (both sides of same axle).",
    averageCost: "$150-$300 for pair (Parts: $40-$100, Labor: $80-$200).",
    difficultyLevel: "Beginner",
    relatedParts: ["Sway Bar", "Struts", "Control Arms", "Sway Bar Bushings"],
    safetyWarnings: "Broken sway bar links compromise vehicle stability in emergency maneuvers. While vehicle remains drivable, handling in corners and emergency situations is degraded."
  },
  "control arms": {
    name: "Control Arms (A-Arms, Wishbones)",
    category: "Suspension & Steering",
    function: "Connect wheel hub assemblies to the vehicle frame, allowing controlled up-down wheel movement while maintaining proper alignment geometry.",
    location: "Between frame/subframe and wheel hub. Most vehicles have lower control arms; many also have upper control arms. Front and rear axles.",
    howItWorks: "Metal arms with bushings at frame attachment points and ball joint at wheel end. Allow vertical suspension travel while constraining forward-backward and side-to-side wheel movement. Maintain proper camber, caster, and toe angles through suspension travel.",
    symptomsOfFailure: [
      "Clunking noise from front or rear suspension",
      "Steering wander or pulling",
      "Uneven or rapid tire wear",
      "Vibration at highway speeds",
      "Poor handling or loose feeling",
      "Visible damage or torn bushings",
      "Cannot achieve proper wheel alignment"
    ],
    maintenanceInterval: "Bushings and ball joints: 80,000-120,000 miles. Arms themselves can last 150,000+ miles unless damaged. Inspect during alignment service.",
    averageCost: "$300-$800 per arm (Parts: $100-$400, Labor: $150-$400). Requires wheel alignment afterward.",
    difficultyLevel: "Advanced",
    relatedParts: ["Ball Joints", "Control Arm Bushings", "Struts/Shocks", "Wheel Alignment", "Subframe"],
    safetyWarnings: "Severely worn control arm bushings or broken arms can cause wheel misalignment or separation, leading to loss of control. Inspect regularly, especially after impact with curbs or potholes."
  },
  
  // === ADDITIONAL TRANSMISSION SYSTEM COMPONENTS ===
  "torque converter": {
    name: "Torque Converter",
    category: "Transmission & Drivetrain",
    function: "In automatic transmissions, multiplies engine torque and allows the engine to run while the vehicle is stopped without stalling.",
    location: "Between the engine and automatic transmission, inside the transmission bell housing, attached to the flexplate.",
    howItWorks: "Fluid coupling uses transmission fluid to transfer power from engine to transmission. Three main components: impeller (engine-driven), turbine (transmission-driven), and stator (torque multiplication). At low speeds, stator redirects fluid for torque multiplication. At higher speeds, it freewheels for direct coupling.",
    symptomsOfFailure: [
      "Shuddering during acceleration",
      "Slipping transmission",
      "Overheating transmission",
      "Contaminated transmission fluid",
      "Higher than normal stall speed",
      "Poor fuel economy",
      "Whining or grinding noise from transmission"
    ],
    maintenanceInterval: "Should last 100,000-200,000+ miles with proper maintenance. Regular transmission fluid changes critical to longevity.",
    averageCost: "$1,200-$3,000 (Parts: $400-$1,500, Labor: $600-$1,500). Requires transmission removal.",
    difficultyLevel: "Advanced",
    relatedParts: ["Automatic Transmission", "Transmission Fluid", "Flexplate", "Transmission Cooler"],
    safetyWarnings: "A failing torque converter causes transmission overheating which damages internal components. Shuddering can affect vehicle control. Address symptoms promptly to prevent transmission failure."
  },
  "transfer case": {
    name: "Transfer Case",
    category: "Transmission & Drivetrain",
    function: "In four-wheel drive and all-wheel drive vehicles, splits power from the transmission to front and rear axles, enabling 4WD/AWD operation.",
    location: "Mounted behind the transmission, connected to both front and rear driveshafts. Found only on 4WD/AWD vehicles.",
    howItWorks: "Gearbox with input from transmission output shaft and outputs to front and rear driveshafts. Contains clutch packs, chains, or gears to distribute torque. Electronic or manual shift mechanism selects 2WD, 4WD High, or 4WD Low. AWD systems use electronically controlled clutches for variable power distribution.",
    symptomsOfFailure: [
      "Grinding or humming noise from under vehicle",
      "Difficulty shifting between 2WD and 4WD",
      "4WD indicator light flashing or not illuminating",
      "Fluid leak from transfer case",
      "Jumping or binding in tight turns (4WD mode)",
      "Vibration at highway speeds",
      "Loss of power to front or rear axle"
    ],
    maintenanceInterval: "Fluid change every 30,000-60,000 miles for 4WD. AWD systems: 60,000-90,000 miles. Check owner's manual for specific requirements.",
    averageCost: "Fluid change: $150-$300. Rebuild: $1,500-$3,500. Replacement: $2,500-$5,000.",
    difficultyLevel: "Advanced",
    relatedParts: ["Front Driveshaft", "Rear Driveshaft", "Transmission", "Differential", "4WD Actuator"],
    safetyWarnings: "Driving with failed transfer case can damage transmission, driveshafts, and differentials. In AWD vehicles, unmatched tire sizes cause excessive wear. Never mix tire sizes on AWD vehicles."
  },
  "cv axle": {
    name: "CV Axle (Drive Axle, Half-Shaft)",
    category: "Transmission & Drivetrain",
    function: "Transfers power from the transmission or differential to the drive wheels while allowing for suspension movement and steering.",
    location: "Between transmission/differential and wheel hub on front-wheel drive and all-wheel drive vehicles. One per drive wheel.",
    howItWorks: "Steel shaft with CV joints at each end (inner and outer). Inner CV joint connects to transmission or differential, outer joint connects to wheel hub. Flexible joints allow constant velocity power transfer through suspension travel and steering angles.",
    symptomsOfFailure: [
      "Clicking or popping noise during turns",
      "Vibration during acceleration",
      "Grease on inner wheel well (torn CV boot)",
      "Clunking when accelerating or decelerating",
      "Excessive vibration at highway speeds",
      "Visible torn or cracked CV boots"
    ],
    maintenanceInterval: "CV boots should be inspected every oil change. Boots typically last 50,000-100,000 miles. Axle assembly can last 100,000-200,000+ miles if boots are maintained.",
    averageCost: "$300-$800 per axle (Parts: $150-$400, Labor: $150-$400). Boot replacement alone: $150-$250 if caught early.",
    difficultyLevel: "Intermediate",
    relatedParts: ["CV Joints", "CV Boots", "Wheel Bearing", "Transmission", "Wheel Hub"],
    safetyWarnings: "Torn CV boot leads to joint failure within a few thousand miles. Complete axle failure causes loss of power to that wheel. Replace boots immediately when torn."
  },
  
  // === TIRES & WHEELS SYSTEM ===
  "tires": {
    name: "Tires",
    category: "Tires & Wheels System",
    function: "Provide traction, handling, braking grip, and ride comfort while supporting the vehicle's weight and absorbing road impacts.",
    location: "Mounted on wheel rims at all four corners of the vehicle.",
    howItWorks: "Rubber compound with tread pattern provides grip through mechanical interlocking with road surface and molecular adhesion. Internal structure includes steel belts and fabric cords for strength. Air pressure (typically 30-35 PSI) supports load and affects handling characteristics. Tread pattern channels water for wet grip.",
    symptomsOfFailure: [
      "Uneven tread wear patterns",
      "Bulges or bubbles in sidewall",
      "Cracks in rubber or dry rot",
      "Tread depth below 2/32 inch (legal minimum)",
      "Vibration at highway speeds",
      "Poor wet weather traction",
      "Visible damage, punctures, or objects in tread"
    ],
    maintenanceInterval: "Typical lifespan: 40,000-80,000 miles depending on type and driving. Rotate every 5,000-8,000 miles. Check pressure monthly. Replace when tread reaches 4/32 inch for wet weather safety.",
    averageCost: "$100-$300 per tire (economy to premium). Installation: $20-$50 per tire. Full set with alignment: $500-$1,500.",
    difficultyLevel: "Beginner",
    relatedParts: ["Wheels/Rims", "TPMS Sensors", "Wheel Balancing", "Wheel Alignment", "Valve Stems"],
    safetyWarnings: "CRITICAL: Worn or damaged tires drastically reduce braking and handling, especially in wet conditions. Underinflated tires cause blowouts. Check pressure monthly and before long trips."
  },
  "wheels": {
    name: "Wheels (Rims)",
    category: "Tires & Wheels System",
    function: "Provide mounting surface for tires and transfer driving, braking, and steering forces between tire and hub.",
    location: "One wheel per corner of vehicle, bolted to wheel hub via lug nuts.",
    howItWorks: "Metal (steel or aluminum alloy) wheel with center mounting surface (hub bore), bolt pattern for lug nuts, and outer bead seats for tire. Wheel bears vehicle weight and transfers all forces between tire and suspension/brake components.",
    symptomsOfFailure: [
      "Visible cracks, bends, or damage",
      "Vibration at specific speeds",
      "Air leak from tire (bent rim)",
      "Wheel wobble visible when spinning",
      "Corrosion around lug nut seats",
      "Unable to balance tire properly",
      "Noise or clicking from wheel area"
    ],
    maintenanceInterval: "Should last vehicle lifetime unless damaged. Inspect for damage after hitting potholes or curbs. Torque lug nuts to spec after tire work. Refinish alloy wheels if corroded.",
    averageCost: "Steel wheels: $50-$150 each. Alloy wheels: $100-$500+ each. Depends on size and vehicle.",
    difficultyLevel: "Beginner",
    relatedParts: ["Tires", "Lug Nuts", "Wheel Hub", "TPMS Sensors", "Wheel Bearings"],
    safetyWarnings: "Bent or cracked wheels can cause sudden air loss and tire failure. Damaged wheels compromise structural integrity. Replace damaged wheels immediately - do not attempt to repair cracks."
  },
  "lug nuts": {
    name: "Lug Nuts (Wheel Nuts)",
    category: "Tires & Wheels System",
    function: "Secure wheels to the wheel hub with proper clamping force to safely attach wheels to the vehicle.",
    location: "Threaded onto wheel studs through holes in the wheel, typically 4-6 lug nuts per wheel.",
    howItWorks: "Threaded fasteners with conical or flat seat that centers and clamps wheel to hub. Must be torqued to specific value (typically 80-120 ft-lbs) in star pattern to ensure even clamping and prevent warping. Locking lug nuts have special patterns requiring a key.",
    symptomsOfFailure: [
      "Loose feeling or clicking from wheel",
      "Wheel wobble",
      "Vibration that changes with speed",
      "Visible gaps between wheel and hub",
      "Stripped threads or rounded lug nuts",
      "Wheel studs pulling through wheel",
      "Corrosion preventing removal"
    ],
    maintenanceInterval: "Check torque after any wheel removal and after 50-100 miles. Inspect for damage during tire rotations. Replace if stripped, damaged, or excessively corroded.",
    averageCost: "$2-$10 per lug nut. Full set (20 nuts): $40-$200 depending on type. Locking lug nuts: $30-$80 per set.",
    difficultyLevel: "Beginner",
    relatedParts: ["Wheel Studs", "Wheels", "Wheel Hub", "Torque Wrench"],
    safetyWarnings: "CRITICAL: Improperly torqued lug nuts can cause wheel separation while driving - potentially catastrophic. Always use torque wrench and star pattern. Check torque after wheel installation."
  },
  "tpms sensors": {
    name: "TPMS Sensors (Tire Pressure Monitoring System)",
    category: "Tires & Wheels System",
    function: "Monitor tire pressure in real-time and alert driver to underinflation or rapid pressure loss for safety and fuel efficiency.",
    location: "Inside each tire, attached to the valve stem or mounted on the wheel inner barrel.",
    howItWorks: "Battery-powered sensors measure tire pressure and temperature, transmitting data wirelessly (315MHz or 433MHz) to receiver module. System warns driver when pressure drops 25% below recommended or detects rapid deflation. Direct TPMS uses sensors in each tire; indirect TPMS uses ABS sensors to detect rotation speed differences.",
    symptomsOfFailure: [
      "TPMS warning light stays on",
      "TPMS light flashes then stays solid",
      "Inaccurate pressure readings",
      "System doesn't alert to low pressure",
      "Sensor won't relearn after tire service",
      "Dead sensor battery (typically 7-10 years)",
      "Damaged sensor from improper tire mounting"
    ],
    maintenanceInterval: "Sensor batteries last 7-10 years (not replaceable - replace entire sensor). Inspect/test during tire service. Relearn procedure required after tire rotation or sensor replacement.",
    averageCost: "$50-$150 per sensor (Parts: $30-$80, Labor/Programming: $20-$70). Full set: $200-$600.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Valve Stems", "Tires", "TPMS Module", "Wheels"],
    safetyWarnings: "Underinflated tires increase stopping distance, reduce handling, and can cause blowouts. TPMS is a critical safety system. Don't ignore warnings. Check pressure manually if system fails."
  },
  "wheel alignment": {
    name: "Wheel Alignment",
    category: "Tires & Wheels System",
    function: "Ensures wheels are positioned at correct angles relative to each other and the road for optimal tire wear, handling, and safety.",
    location: "Service adjustment of camber, caster, and toe angles at all four wheels (or front-only on some vehicles).",
    howItWorks: "Alignment adjusts three main angles: Camber (wheel tilt in/out), Caster (steering axis angle front/back), and Toe (wheels pointing in/out). Proper alignment ensures even tire contact with road, straight tracking, and optimal handling. Adjustment made via control arm bolts, tie rod ends, and strut mounts.",
    symptomsOfFailure: [
      "Vehicle pulls to one side",
      "Steering wheel off-center when driving straight",
      "Uneven or rapid tire wear",
      "Steering wheel vibration",
      "Squealing tires during turns",
      "Wandering or loose steering feel",
      "Poor handling or instability"
    ],
    maintenanceInterval: "Check annually or every 12,000-15,000 miles. Required after suspension work, new tires, or hitting curbs/potholes. Some vehicles need only 2-wheel (front) alignment.",
    averageCost: "2-wheel alignment: $50-$100. 4-wheel alignment: $100-$200. Lifetime alignment packages available at some shops.",
    difficultyLevel: "Advanced",
    relatedParts: ["Tires", "Suspension Components", "Tie Rods", "Control Arms", "Steering System"],
    safetyWarnings: "Poor alignment causes rapid tire wear, costing hundreds in premature tire replacement. Affects braking distance and emergency handling. Critical for vehicle safety and control."
  },
  "wheel balancing": {
    name: "Wheel Balancing",
    category: "Tires & Wheels System",
    function: "Ensures even weight distribution around the wheel and tire assembly to prevent vibration and uneven tire wear.",
    location: "Service performed using balancing machine; weights attached to wheel rim.",
    howItWorks: "Wheel/tire assembly spun on computerized balancing machine to detect heavy spots. Small lead or steel weights clipped or adhered to rim to counterbalance heavy areas. Static balancing corrects up-down motion; dynamic balancing corrects side-to-side wobble. Precision balancing eliminates vibration.",
    symptomsOfFailure: [
      "Vibration in steering wheel at highway speeds",
      "Vibration in seat or floor at specific speeds",
      "Uneven or cupping tire wear",
      "Premature suspension component wear",
      "Missing balance weights on wheel rim",
      "Vibration worsens with speed",
      "Recently mounted tires never felt smooth"
    ],
    maintenanceInterval: "Balance when mounting new tires. Re-balance if vibration develops or every 5,000-6,000 miles for longevity. Check balance after hitting large pothole.",
    averageCost: "$15-$75 per tire. Often included free with tire purchase or rotation service.",
    difficultyLevel: "Beginner",
    relatedParts: ["Tires", "Wheels", "Wheel Bearings", "Suspension Components"],
    safetyWarnings: "Unbalanced wheels cause premature tire wear and suspension damage. Severe imbalance affects braking and handling. Vibration can mask other safety issues like worn ball joints."
  },
  
  // === BODY / INTERIOR / SAFETY SYSTEM ===
  "airbags": {
    name: "Airbags (Supplemental Restraint System)",
    category: "Body / Interior / Safety System",
    function: "Deploy rapidly during collision to cushion occupants and reduce impact forces, working with seatbelts to prevent serious injury.",
    location: "Front airbags: steering wheel and dashboard. Side airbags: seats or door panels. Curtain airbags: roof rails. Knee airbags: lower dashboard.",
    howItWorks: "Crash sensors detect sudden deceleration. Airbag control module triggers inflators which rapidly generate nitrogen gas through chemical reaction (sodium azide). Bag inflates in 20-30 milliseconds. Vent holes allow controlled deflation after impact.",
    symptomsOfFailure: [
      "Airbag warning light illuminated",
      "SRS light stays on",
      "Deployed airbag (after collision)",
      "Damaged clock spring (steering wheel airbag)",
      "Loose connections under seats",
      "Recent water damage or flooding",
      "Recall for airbag inflators"
    ],
    maintenanceInterval: "No routine maintenance required. Inspect warning light at startup. Replace entire system if deployed. Some manufacturers recommend replacement at 10-15 years due to degradation.",
    averageCost: "Deployed airbag replacement: $1,000-$6,000+ depending on number deployed. Includes new module, bags, sensors, and labor. Clock spring: $200-$500.",
    difficultyLevel: "Advanced",
    relatedParts: ["Airbag Sensors", "Clock Spring", "Seat Belt Pretensioners", "Airbag Control Module"],
    safetyWarnings: "CRITICAL: Never attempt DIY airbag repair. Improper handling can cause deployment resulting in serious injury. Disconnected airbags are safety hazard. Takata inflator recall - check your VIN."
  },
  "seat belts": {
    name: "Seat Belts",
    category: "Body / Interior / Safety System",
    function: "Primary safety restraint that prevents occupant ejection and reduces impact forces during collision by distributing crash forces across stronger body areas.",
    location: "Mounted to vehicle structure at three points: floor, B-pillar, and seat or floor for lap belt. One per seating position.",
    howItWorks: "3-point harness uses retractor with locking mechanism. In crash, pretensioner fires to remove slack. Retractor locks via inertia reel when sudden deceleration detected. Webbing distributes force across chest and pelvis. Load limiters prevent excessive force.",
    symptomsOfFailure: [
      "Belt doesn't retract properly",
      "Frayed or cut webbing",
      "Buckle won't latch or release",
      "Pretensioner deployed (after collision)",
      "Belt extends too far or locks up",
      "Seat belt warning light stays on",
      "Mounting points loose or damaged"
    ],
    maintenanceInterval: "Inspect regularly for fraying, cuts, and proper operation. Replace after any collision where airbags deployed. Replace if damaged or doesn't retract/lock properly.",
    averageCost: "Seat belt assembly: $100-$400 per seat. Pretensioner: $200-$600. Buckle: $50-$150.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Seat Belt Pretensioners", "Seat Belt Buckle", "Airbag System", "Seat Belt Sensors"],
    safetyWarnings: "CRITICAL: Seat belts are most important safety device. Never use damaged belts. Deployed pretensioners must be replaced. Belt extensions reduce effectiveness. Always replace belts after moderate/severe collision."
  },
  "windshield wipers": {
    name: "Windshield Wiper Blades",
    category: "Body / Interior / Safety System",
    function: "Clear rain, snow, and debris from windshield to maintain visibility for safe driving.",
    location: "Attached to wiper arms on the windshield exterior. Driver and passenger side, plus rear wiper on SUVs/wagons.",
    howItWorks: "Rubber blade with metal or composite frame presses against glass. Wiper motor drives linkage that moves arms in sweeping motion. Spring tension in arm maintains blade contact. Windshield washer fluid assists cleaning.",
    symptomsOfFailure: [
      "Streaking or skipping across windshield",
      "Chattering or squeaking noise",
      "Missing sections in wipe pattern",
      "Rubber torn or separated from frame",
      "Blades lift off glass at highway speeds",
      "Smearing rather than clearing water",
      "Hardened or cracked rubber"
    ],
    maintenanceInterval: "Replace every 6-12 months or when performance declines. More frequent in harsh climates (sun, ice). Inspect before rainy season.",
    averageCost: "$15-$40 per blade (economy to premium). Pair: $30-$80. Installation usually free.",
    difficultyLevel: "Beginner",
    relatedParts: ["Wiper Motor", "Wiper Arms", "Wiper Linkage", "Washer Fluid Pump"],
    safetyWarnings: "Poor visibility from worn wipers is dangerous. Can scratch windshield with worn blades. Replace at first sign of reduced performance. Critical safety item."
  },
  "wiper motor": {
    name: "Windshield Wiper Motor",
    category: "Body / Interior / Safety System",
    function: "Electrically drives the wiper linkage to move wiper blades across the windshield at variable speeds.",
    location: "Under the hood, typically near the base of the windshield below the cowl panel. Rear wiper motor in lift gate or rear door.",
    howItWorks: "Electric motor with reduction gearing converts rotational motion to oscillating movement via linkage arms. Multi-speed motor provides intermittent, low, and high wiper speeds. Park position switch returns wipers to rest position when turned off.",
    symptomsOfFailure: [
      "Wipers don't move or move slowly",
      "Wipers only work on certain speeds",
      "Wipers won't park in correct position",
      "Humming or grinding noise from under hood",
      "Blown wiper fuse",
      "Intermittent wiper operation",
      "Wipers stop mid-windshield"
    ],
    maintenanceInterval: "Should last 100,000-200,000+ miles. No routine maintenance. Replace when failed.",
    averageCost: "$150-$350 (Parts: $75-$200, Labor: $75-$200). Rear wiper motor: $100-$250.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Wiper Blades", "Wiper Linkage", "Wiper Arms", "Wiper Switch", "Fuses"],
    safetyWarnings: "Failed wipers in rain or snow are severe safety hazard. If wipers fail during use, pull over safely. Don't operate wipers with snow/ice load - can damage motor."
  },
  "washer fluid pump": {
    name: "Washer Fluid Pump",
    category: "Body / Interior / Safety System",
    function: "Pumps windshield washer fluid from reservoir through nozzles onto windshield to assist wiper cleaning.",
    location: "Mounted in or on the washer fluid reservoir under the hood. Separate pump for rear washer if equipped.",
    howItWorks: "Small electric pump activated by washer switch. Draws fluid from reservoir and pressurizes it through hoses to spray nozzles. Check valve prevents fluid from draining back into reservoir.",
    symptomsOfFailure: [
      "No fluid spray when activated",
      "Weak or intermittent spray",
      "Pump runs but no fluid",
      "Leaking fluid from pump or hoses",
      "Pump makes noise but doesn't spray",
      "Blown fuse for washer system",
      "Frozen pump in winter"
    ],
    maintenanceInterval: "Should last 80,000-150,000+ miles. Keep reservoir filled with proper washer fluid (not water). Use winter formula in cold climates to prevent freezing.",
    averageCost: "$50-$150 (Parts: $20-$60, Labor: $30-$90). Simple replacement.",
    difficultyLevel: "Beginner",
    relatedParts: ["Washer Fluid Reservoir", "Washer Nozzles", "Washer Hoses", "Washer Fluid"],
    safetyWarnings: "Washer function is critical for visibility in dirty/salty road conditions. Check fluid level regularly. Use proper washer fluid - water freezes and doesn't clean effectively."
  },
  "window regulators": {
    name: "Window Regulators (Power Window Mechanisms)",
    category: "Body / Interior / Safety System",
    function: "Raises and lowers door windows smoothly using electric motor and mechanical linkage.",
    location: "Inside door panel, one regulator per power window.",
    howItWorks: "Electric motor drives cable or gear mechanism that moves window up and down in glass channels. Window switch controls motor direction. Anti-pinch sensors reverse window if obstruction detected. One-touch-down/up uses programmable module.",
    symptomsOfFailure: [
      "Window moves slowly or not at all",
      "Window falls down into door",
      "Grinding or clicking noise",
      "Window off-track or tilted",
      "One-touch feature doesn't work",
      "Window works intermittently",
      "Broken cables visible in door"
    ],
    maintenanceInterval: "Should last 100,000+ miles. Lubricate window channels during service. No routine maintenance.",
    averageCost: "$200-$500 per window (Parts: $100-$250, Labor: $100-$300). Front windows typically cost more.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Window Motor", "Window Switches", "Door Panel", "Window Channels"],
    safetyWarnings: "Failed window leaves vehicle unsecure. Window falling into door during driving is safety hazard. Anti-pinch feature critical for child safety."
  },
  "door locks": {
    name: "Door Locks & Actuators",
    category: "Body / Interior / Safety System",
    function: "Secure vehicle doors and provide power locking/unlocking controlled by key fob or switch.",
    location: "Inside each door, connected to door latch mechanism.",
    howItWorks: "Electric actuator moves lock rod connected to latch. Body Control Module coordinates all locks to operate together. Remote key fob sends wireless signal to receiver. Child safety locks disable interior door handles. Deadlocking prevents forced entry.",
    symptomsOfFailure: [
      "Doors don't lock or unlock with key fob",
      "One door doesn't lock/unlock with others",
      "Clicking noise but no lock movement",
      "Key fob works but switches don't (or vice versa)",
      "Door ajar light stays on",
      "Child lock won't disengage",
      "Frozen locks in winter"
    ],
    maintenanceInterval: "Should last 100,000-150,000+ miles. Lubricate lock cylinder annually. Replace key fob batteries every 2-3 years.",
    averageCost: "$150-$350 per door actuator (Parts: $50-$150, Labor: $80-$200). Key fob programming: $50-$150.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Door Latch", "Key Fob", "Body Control Module", "Door Lock Switches"],
    safetyWarnings: "Failed locks compromise vehicle security. Faulty door ajar sensor can allow doors to open while driving. Child locks critical for child safety."
  },
  "mirrors": {
    name: "Side Mirrors (Door Mirrors)",
    category: "Body / Interior / Safety System",
    function: "Provide rearward and side visibility to monitor traffic, assist lane changes, and park safely.",
    location: "Mounted on front doors or front fenders, driver and passenger sides.",
    howItWorks: "Glass mirror with adjustment mechanism (manual or electric motors). Heated mirrors use resistive element to melt ice/fog. Some include blind spot indicators, turn signals, auto-dimming, and power-folding for parking. Wide-angle or convex passenger mirror increases field of view.",
    symptomsOfFailure: [
      "Mirror won't adjust electrically",
      "Broken or missing mirror glass",
      "Mirror housing cracked or loose",
      "Heater doesn't defrost mirror",
      "Turn signal or blind spot indicator not working",
      "Mirror vibrates excessively",
      "Power-fold feature inoperative"
    ],
    maintenanceInterval: "Should last vehicle lifetime unless damaged. Clean regularly. No routine maintenance. Replace glass if cracked or auto-dimming feature fails.",
    averageCost: "Mirror glass: $30-$100. Complete mirror assembly: $150-$500. Depends on features (heated, power, blind spot, etc.).",
    difficultyLevel: "Beginner",
    relatedParts: ["Mirror Glass", "Mirror Motors", "Heated Mirror Elements", "Turn Signal Lights"],
    safetyWarnings: "CRITICAL: Proper mirror adjustment and function essential for safe driving. Broken mirrors create blind spots. Adjust mirrors to minimize blind spots before driving."
  },
  "bumpers": {
    name: "Bumpers",
    category: "Body / Interior / Safety System",
    function: "Absorb minor impact energy in low-speed collisions to protect vehicle body and occupants, and house safety/convenience features.",
    location: "Front and rear of vehicle, integrated with body design.",
    howItWorks: "Bumper cover (plastic/composite) over impact bar (steel/aluminum) and energy absorbers (foam/plastic). Designed to absorb 2.5-5 mph impacts without damage to vehicle structure. Houses sensors, cameras, grilles, fog lights, and collision mitigation systems.",
    symptomsOfFailure: [
      "Cracked or broken bumper cover",
      "Loose or sagging bumper",
      "Missing mounting brackets",
      "Damaged parking sensors or cameras",
      "Rust on metal impact bar",
      "Gaps between bumper and body panels",
      "Paint damage or scratches"
    ],
    maintenanceInterval: "No routine maintenance. Inspect after minor collisions. Touch up paint chips to prevent rust. Replace energy absorbers after impact.",
    averageCost: "Bumper cover: $300-$1,500. Professional painting: $300-$800. Complete assembly with sensors/cameras: $1,000-$3,000.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Parking Sensors", "Backup Camera", "Fog Lights", "Impact Bar", "Bumper Reinforcement"],
    safetyWarnings: "Damaged bumpers reduce collision protection. Improperly installed bumpers can separate in collision. Replace damaged energy absorbers - they don't recover after impact."
  },
  "frame": {
    name: "Frame / Chassis",
    category: "Body / Interior / Safety System",
    function: "Structural foundation that supports all vehicle components, provides mounting points, and maintains structural integrity during normal use and collisions.",
    location: "Underlies entire vehicle. Body-on-frame: separate ladder frame. Unibody: integrated frame and body structure.",
    howItWorks: "High-strength steel or aluminum framework engineered with crumple zones to absorb collision energy, protecting occupant cabin. Distributes suspension, powertrain, and cargo loads. Provides mounting for suspension, engine, transmission, body panels, and seats.",
    symptomsOfFailure: [
      "Visible rust or corrosion on frame rails",
      "Frame damage from collision",
      "Doors or panels misaligned",
      "Uneven gaps between body panels",
      "Vehicle doesn't track straight",
      "Unusual creaking or flexing",
      "Failed safety inspection"
    ],
    maintenanceInterval: "Should last vehicle lifetime with proper rust prevention. Inspect annually for rust in salt-belt regions. Undercoat rust prevention treatment recommended.",
    averageCost: "Frame straightening: $800-$10,000+ depending on damage. Unibody repair: $500-$5,000. Severe damage may total the vehicle.",
    difficultyLevel: "Advanced",
    relatedParts: ["Subframe", "Body Panels", "Suspension Mounts", "Floor Pans", "Rocker Panels"],
    safetyWarnings: "CRITICAL: Frame damage compromises crash protection and structural integrity. Rusted frame can break during collision. Severe rust or damage may render vehicle unsafe and unrepairable."
  },
  
  // === COMPUTER / SENSORS / ADAS SYSTEM ===
  "ecu": {
    name: "ECU/PCM (Engine Control Unit / Powertrain Control Module)",
    category: "Computer / Sensors / ADAS System",
    function: "Main computer that controls engine operation by managing fuel injection, ignition timing, emissions systems, and overall powertrain performance.",
    location: "Under hood, typically near firewall or fender. Some vehicles have ECU inside cabin under dashboard.",
    howItWorks: "Microprocessor receives inputs from dozens of sensors (oxygen, temperature, airflow, position sensors). Processes data in real-time and controls fuel injectors, ignition coils, EVAP purge, idle speed, and more. Stores diagnostic trouble codes. Continuously adapts fuel trims for optimal performance.",
    symptomsOfFailure: [
      "Check Engine Light on",
      "No start or hard starting",
      "Poor fuel economy",
      "Rough idle or stalling",
      "Transmission shifting issues",
      "Reduced power or limp mode",
      "Multiple sensor codes",
      "Intermittent electrical issues"
    ],
    maintenanceInterval: "Should last vehicle lifetime. No routine maintenance. Protect from water damage. Software updates at dealership as needed.",
    averageCost: "$500-$2,000 (Parts: $300-$1,200, Programming: $100-$400, Labor: $100-$400). Remanufactured units less expensive.",
    difficultyLevel: "Advanced",
    relatedParts: ["All Engine Sensors", "TCM", "BCM", "Fuel Injectors", "Ignition Coils", "Throttle Body"],
    safetyWarnings: "Failed ECU can cause sudden stalling or unintended acceleration. Water damage is common cause. Do not drive through deep water. Incorrect programming can damage engine."
  },
  "bcm": {
    name: "BCM (Body Control Module)",
    category: "Computer / Sensors / ADAS System",
    function: "Controls body electronics including lighting, wipers, power windows, locks, interior accessories, and coordinates with other modules.",
    location: "Usually under dashboard, behind kick panel, or under rear seat. Varies by manufacturer.",
    howItWorks: "Central computer for body electrical functions. Receives inputs from switches and sensors, then controls relays and motors. Manages CAN bus communication between modules. Stores configuration for accessories, remote key programming, and lighting delays.",
    symptomsOfFailure: [
      "Interior lights don't work correctly",
      "Power windows or locks inoperative",
      "Wipers don't work",
      "Key fob won't program",
      "Warning lights stay on",
      "Electrical accessories fail randomly",
      "Battery drain when parked",
      "Multiple electrical faults"
    ],
    maintenanceInterval: "Should last vehicle lifetime. No routine maintenance. Protect from water leaks. Programming/updates at dealership.",
    averageCost: "$400-$1,500 (Parts: $250-$900, Programming: $100-$300, Labor: $100-$400).",
    difficultyLevel: "Advanced",
    relatedParts: ["ECU", "Light Switches", "Window Motors", "Door Lock Actuators", "Instrument Cluster"],
    safetyWarnings: "BCM failure can disable lights while driving. Failed module can drain battery. Water damage common - check for leaks in cabin. Programming to specific VIN required."
  },
  "tcm": {
    name: "TCM (Transmission Control Module)",
    category: "Computer / Sensors / ADAS System",
    function: "Controls automatic transmission operation including shift points, torque converter lockup, and adaptive shift learning.",
    location: "Inside transmission (internal), under hood, or under vehicle near transmission.",
    howItWorks: "Receives inputs from speed sensors, throttle position, engine load, and transmission fluid temperature. Commands shift solenoids to change gears at optimal points. Adjusts line pressure for smooth shifts. Learns driver habits and adapts shift strategy. Communicates with ECU via CAN bus.",
    symptomsOfFailure: [
      "Transmission won't shift or stuck in gear",
      "Harsh or delayed shifting",
      "Limp mode (3rd gear only)",
      "Check Engine Light with transmission codes",
      "Erratic shifting patterns",
      "No reverse or specific gear",
      "Speedometer doesn't work"
    ],
    maintenanceInterval: "Should last 150,000+ miles. No routine maintenance. Keep transmission fluid clean. Software updates at dealership.",
    averageCost: "$500-$1,800 (Parts: $300-$1,000, Programming: $100-$400, Labor: $100-$500). Internal TCMs require transmission removal.",
    difficultyLevel: "Advanced",
    relatedParts: ["Transmission", "Shift Solenoids", "Speed Sensors", "ECU/PCM", "Transmission Fluid"],
    safetyWarnings: "Failed TCM can cause loss of drive while moving. Limp mode limits speed but allows safe stop. Incorrect programming can damage transmission. Address immediately."
  },
  "abs module": {
    name: "ABS Module (Anti-lock Brake System Control Module)",
    category: "Computer / Sensors / ADAS System",
    function: "Prevents wheel lockup during hard braking by rapidly modulating brake pressure to individual wheels for maximum stopping power and steering control.",
    location: "Typically under hood near brake master cylinder or brake booster. Contains hydraulic pump and solenoid valves.",
    howItWorks: "Monitors wheel speed sensors continuously. Detects when wheel is about to lock (rotating slower than others). Rapidly pulses brake pressure (5-15 times per second) to that wheel to prevent lockup. Driver feels pulsation in brake pedal. Also controls traction control and stability systems.",
    symptomsOfFailure: [
      "ABS warning light illuminated",
      "Traction control light on",
      "Stability control disabled",
      "Pulsating brake pedal during normal braking",
      "Grinding noise from ABS module",
      "Increased stopping distance in emergency",
      "Module leaking brake fluid",
      "Battery drain (faulty pump running)"
    ],
    maintenanceInterval: "Should last 100,000-200,000+ miles. No routine maintenance. Flush brake fluid per schedule. Protect from water/salt exposure.",
    averageCost: "$800-$2,500 (Parts: $500-$1,500, Programming: $100-$300, Labor: $200-$700). Requires bleeding and programming.",
    difficultyLevel: "Advanced",
    relatedParts: ["Wheel Speed Sensors", "Brake System", "Stability Control", "Master Cylinder", "Brake Fluid"],
    safetyWarnings: "CRITICAL: Failed ABS means no anti-lock protection - wheels can lock in emergency stops. Stability and traction control also disabled. Leaking module causes brake fluid loss and brake failure."
  },
  "tpms module": {
    name: "TPMS Module (Tire Pressure Monitoring System Receiver)",
    category: "Computer / Sensors / ADAS System",
    function: "Receives wireless signals from tire pressure sensors and alerts driver to low tire pressure conditions.",
    location: "Inside cabin, often integrated with BCM or as separate module under dash or in trunk.",
    howItWorks: "Radio frequency receiver (315MHz or 433MHz) monitors signals from all four TPMS sensors. Compares pressure readings to programmed thresholds. Triggers dashboard warning when pressure drops 25% below recommended. Sensor ID learning procedure required after tire service.",
    symptomsOfFailure: [
      "TPMS light stays on despite correct pressure",
      "System won't relearn sensor IDs",
      "Intermittent TPMS warnings",
      "Shows wrong tire as low",
      "System doesn't detect low pressure",
      "TPMS light flashing",
      "Multiple sensor faults displayed"
    ],
    maintenanceInterval: "Should last vehicle lifetime. No routine maintenance. Sensor relearn after tire rotation or replacement required.",
    averageCost: "$200-$600 (Parts: $100-$350, Programming/Labor: $100-$250).",
    difficultyLevel: "Intermediate",
    relatedParts: ["TPMS Sensors", "Tires", "BCM", "Instrument Cluster"],
    safetyWarnings: "Failed TPMS removes important safety warning system. Underinflated tires increase crash risk and blowout potential. Manually check pressures monthly if system fails."
  },
  "parking sensors": {
    name: "Parking Sensors (Ultrasonic Sensors)",
    category: "Computer / Sensors / ADAS System",
    function: "Detect obstacles near vehicle during low-speed parking maneuvers and alert driver with audible beeps and visual indicators.",
    location: "Mounted in front and/or rear bumper covers. Typically 4-8 sensors total.",
    howItWorks: "Ultrasonic sensors emit high-frequency sound waves (40kHz). When waves reflect off nearby objects, sensor measures time delay to calculate distance. Beeping frequency increases as distance decreases. Some systems show distance on display. Activated automatically in reverse; front sensors active at low speeds.",
    symptomsOfFailure: [
      "Continuous beeping when no obstacles present",
      "No beeping despite close obstacle",
      "One or more sensors not working",
      "System fault message",
      "Sensors covered in dirt/snow/ice",
      "Cracked or damaged sensor",
      "False alarms in rain or snow"
    ],
    maintenanceInterval: "Should last 100,000+ miles. Keep sensors clean. Inspect after bumper damage. No routine maintenance.",
    averageCost: "$100-$300 per sensor (Parts: $50-$150, Labor: $50-$150). Full system replacement: $500-$1,500.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Bumper", "Backup Camera", "Parking Assist Module", "Display Screen"],
    safetyWarnings: "Parking sensors are aids, not replacements for visual checks. Can miss small children, low objects, or thin poles. Always look before moving. System may fail in extreme weather."
  },
  "backup camera": {
    name: "Backup Camera (Rear View Camera)",
    category: "Computer / Sensors / ADAS System",
    function: "Provides live video feed of area behind vehicle when in reverse to prevent backing collisions and assist parking.",
    location: "Mounted on rear bumper, tailgate, or license plate area. Camera faces rearward.",
    howItWorks: "Wide-angle camera (typically 130-180 degrees) activates when transmission shifted to reverse. Video signal sent to display screen showing rear view with guide lines. Dynamic guidelines turn with steering wheel on some systems. Night vision uses IR LEDs or low-light sensor.",
    symptomsOfFailure: [
      "No image when in reverse",
      "Black screen or static",
      "Blurry or distorted image",
      "Water/condensation inside lens",
      "Cracked camera lens",
      "Image flickers or cuts out",
      "Guidelines misaligned",
      "Night vision not working"
    ],
    maintenanceInterval: "Should last 80,000-150,000+ miles. Keep lens clean. Inspect after rear-end collision. No routine maintenance.",
    averageCost: "$200-$600 (Parts: $100-$350, Labor: $100-$300). Aftermarket: $50-$300.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Display Screen", "Backup Sensors", "Bumper", "BCM", "Wiring Harness"],
    safetyWarnings: "Required on all new vehicles since 2018. Camera is aid, not replacement for mirrors and looking. Can miss objects directly under bumper or at edges of view. Always verify clearance."
  },
  "radar sensors": {
    name: "Radar Sensors (Adaptive Cruise / Collision Avoidance)",
    category: "Computer / Sensors / ADAS System",
    function: "Detect vehicles and obstacles ahead using radio waves to enable adaptive cruise control, automatic emergency braking, and collision warnings.",
    location: "Front radar: behind front bumper or grille. Rear/side radar: behind rear bumper and in rear quarter panels.",
    howItWorks: "Millimeter wave radar (24GHz or 77GHz) emits radio waves that reflect off objects. Measures distance, closing speed, and angle. ADAS module processes data to maintain following distance, warn of collisions, and apply automatic braking. Multiple sensors provide 360-degree coverage on advanced systems.",
    symptomsOfFailure: [
      "Adaptive cruise control unavailable",
      "Collision warning disabled",
      "Auto emergency braking not working",
      "Blind spot detection fault",
      "Radar obstructed warning",
      "System requires service message",
      "False collision warnings",
      "Cruise control won't engage"
    ],
    maintenanceInterval: "Should last vehicle lifetime. Keep sensors clean. Recalibration required after front-end collision or windshield replacement. Professional alignment critical.",
    averageCost: "$500-$2,000 per sensor (Parts: $300-$1,200, Calibration: $200-$800). Replacement requires professional calibration.",
    difficultyLevel: "Advanced",
    relatedParts: ["ADAS Module", "Cameras", "Brakes", "Cruise Control", "Bumper"],
    safetyWarnings: "CRITICAL: Misaligned radar can cause system failures or false activations. Never cover sensors. Dirt/snow/ice blocks sensors. Systems are aids - driver must remain attentive. Not reliable in all weather."
  },
  "lane assist sensors": {
    name: "Lane Assist Sensors (Lane Keep Assist / Lane Departure Warning)",
    category: "Computer / Sensors / ADAS System",
    function: "Monitor lane markings and warn driver of unintended lane departure or actively steer vehicle to stay centered in lane.",
    location: "Camera typically mounted behind rearview mirror on windshield.",
    howItWorks: "Forward-facing camera identifies lane markings using image processing. System tracks vehicle position within lane. Lane Departure Warning vibrates steering wheel or seat. Lane Keep Assist applies gentle steering torque to center vehicle. Monitors turn signals to avoid warnings during intentional lane changes.",
    symptomsOfFailure: [
      "Lane assist unavailable message",
      "System not detecting lane markings",
      "False warnings on clear lanes",
      "Steering assist not engaging",
      "Camera obstructed warning",
      "Dirty or foggy windshield",
      "System inoperative in rain",
      "Requires service message"
    ],
    maintenanceInterval: "Should last vehicle lifetime. Keep windshield clean in camera area. Recalibration after windshield replacement mandatory.",
    averageCost: "$500-$1,500 (Parts: $300-$900, Calibration: $200-$600). Camera integrated with other ADAS features.",
    difficultyLevel: "Advanced",
    relatedParts: ["Windshield", "Forward Camera", "ADAS Module", "Steering System", "Instrument Cluster"],
    safetyWarnings: "CRITICAL: Lane assist is driver aid, not autonomous driving. Driver must keep hands on wheel. System can fail on worn markings, construction zones, or poor weather. Do not rely solely on system."
  },
  "adaptive cruise control": {
    name: "Adaptive Cruise Control Sensors",
    category: "Computer / Sensors / ADAS System",
    function: "Maintains set speed like regular cruise but automatically adjusts speed to maintain safe following distance from vehicle ahead.",
    location: "Radar sensor behind front bumper or grille. Camera behind rearview mirror on some systems.",
    howItWorks: "Radar detects vehicles ahead and measures distance and closing speed. System automatically reduces speed to maintain programmed following distance (typically 1-4 seconds). Returns to set speed when lane clear. Stop-and-go systems can brake to complete stop and resume. Integrates with automatic emergency braking.",
    symptomsOfFailure: [
      "Adaptive cruise unavailable",
      "Cruise won't engage",
      "Erratic speed control",
      "Sudden hard braking",
      "Following distance incorrect",
      "System cancels unexpectedly",
      "Radar obstructed warning",
      "Works in clear weather only"
    ],
    maintenanceInterval: "Should last vehicle lifetime. Keep sensors clean. Recalibration after collision or sensor replacement required.",
    averageCost: "$800-$2,500 (Parts: $500-$1,500, Calibration: $300-$1,000). Shares components with collision avoidance.",
    difficultyLevel: "Advanced",
    relatedParts: ["Radar Sensors", "ADAS Module", "Brakes", "Throttle Control", "Steering Wheel Controls"],
    safetyWarnings: "CRITICAL: ACC is convenience feature, not autopilot. Driver must remain attentive and ready to brake. System may not detect stationary objects or motorcycles. Not reliable in heavy rain/fog."
  },
  
  // === HYBRID / EV HIGH-VOLTAGE SYSTEM ===
  "hv battery": {
    name: "High-Voltage Battery Pack",
    category: "Hybrid / EV High-Voltage System",
    function: "Stores electrical energy to power electric motor(s) for propulsion in hybrid and electric vehicles.",
    location: "Under rear seat, in cargo floor, or under vehicle center tunnel. Large flat pack in EVs.",
    howItWorks: "Lithium-ion cells (typically 200-400V for hybrids, 400-800V for EVs) arranged in modules. Battery Management System monitors individual cell voltage and temperature. Cooling system (liquid or air) maintains optimal temperature. Charging system replenishes energy from wall charger, regenerative braking, or engine (hybrids).",
    symptomsOfFailure: [
      "Reduced electric range",
      "Hybrid system warning light",
      "Unable to charge or slow charging",
      "Reduced power or performance",
      "Battery overheating warnings",
      "Check hybrid system message",
      "Capacity loss over time",
      "Individual cell failures"
    ],
    maintenanceInterval: "Hybrid: 8-10 years or 100,000-150,000 miles. EV: 8-15 years or 100,000-200,000 miles. Warranty typically 8 years/100,000 miles. Capacity degrades 2-3% per year.",
    averageCost: "Hybrid battery: $2,000-$8,000. EV battery: $5,000-$20,000+. Warranty coverage reduces cost. Refurbished units available.",
    difficultyLevel: "Advanced",
    relatedParts: ["Inverter", "Battery Management System", "DC-DC Converter", "Cooling System", "High-Voltage Cables"],
    safetyWarnings: "CRITICAL: High voltage can kill. Only trained technicians should service HV system. Orange cables indicate high voltage - never touch. Damaged battery can cause thermal runaway (fire). Water damage catastrophic."
  },
  "inverter": {
    name: "Inverter (Power Inverter)",
    category: "Hybrid / EV High-Voltage System",
    function: "Converts DC battery power to AC power for electric motor and converts AC from motor to DC for battery charging during regeneration.",
    location: "Under hood or integrated with motor assembly. Contains high-power electronics and cooling.",
    howItWorks: "Uses IGBT (Insulated Gate Bipolar Transistor) switches to rapidly convert DC to 3-phase AC for motor control. Controls motor torque and speed by varying AC frequency and voltage. During regenerative braking, acts as rectifier converting AC from motor/generator to DC for battery. Manages power flow bidirectionally.",
    symptomsOfFailure: [
      "Loss of electric drive",
      "Reduced power or performance",
      "Loud whining or buzzing noise",
      "Inverter overheating",
      "Check hybrid system warning",
      "Unable to charge battery",
      "Regenerative braking not working",
      "Error codes for inverter fault"
    ],
    maintenanceInterval: "Should last 150,000-200,000+ miles. No routine maintenance. Keep cooling system functioning. Coolant changes per schedule.",
    averageCost: "$2,500-$8,000 (Parts: $1,500-$5,000, Labor: $1,000-$3,000). Remanufactured units less expensive.",
    difficultyLevel: "Advanced",
    relatedParts: ["High-Voltage Battery", "Electric Motor", "Power Electronics Controller", "Cooling System"],
    safetyWarnings: "CRITICAL: Contains lethal high voltage. Only qualified technicians. Inverter failure can cause loss of power while driving. Cooling system failure causes inverter shutdown and stranding."
  },
  "dc-dc converter": {
    name: "DC-DC Converter",
    category: "Hybrid / EV High-Voltage System",
    function: "Steps down high-voltage DC from battery pack (200-800V) to low-voltage DC (12-14V) to charge 12V battery and power vehicle accessories.",
    location: "Under hood, often integrated with inverter or charger module.",
    howItWorks: "Buck converter uses switching electronics to step down voltage efficiently (90%+ efficiency). Replaces traditional alternator in EVs. Powers all 12V systems: lights, radio, computers, accessories. Charges 12V auxiliary battery. Critical for vehicle operation - without 12V power, HV system cannot activate.",
    symptomsOfFailure: [
      "12V battery dead despite good HV battery",
      "Accessories not working",
      "Unable to start vehicle (12V system needed to engage HV)",
      "Warning lights on dash",
      "Intermittent electrical issues",
      "Converter overheating",
      "Loud buzzing from converter"
    ],
    maintenanceInterval: "Should last 100,000-200,000+ miles. No routine maintenance. Keep connections clean.",
    averageCost: "$800-$2,500 (Parts: $500-$1,500, Labor: $300-$1,000).",
    difficultyLevel: "Advanced",
    relatedParts: ["High-Voltage Battery", "12V Auxiliary Battery", "Power Electronics", "Fuse Box"],
    safetyWarnings: "Failed DC-DC converter leaves vehicle inoperable even with full HV battery. 12V system must function to close HV contactors. Keep 12V battery in good condition."
  },
  "electric motor": {
    name: "Electric Motor (Traction Motor)",
    category: "Hybrid / EV High-Voltage System",
    function: "Converts electrical energy from battery into mechanical energy to propel the vehicle. Also functions as generator during regenerative braking.",
    location: "Front motor bay, rear axle, or both (AWD). Directly connected to drive axle or through reduction gear.",
    howItWorks: "Permanent magnet synchronous motor (most common) or AC induction motor. Stator windings create rotating magnetic field when energized with 3-phase AC from inverter. Rotor with permanent magnets follows magnetic field, creating torque. Instant torque at zero RPM. During braking, motor spins as generator producing electricity to recharge battery.",
    symptomsOfFailure: [
      "Loss of power or acceleration",
      "Unusual whining or grinding noise",
      "Vibration during acceleration",
      "Reduced regenerative braking",
      "Overheating motor",
      "Burning smell",
      "Check motor system warning",
      "Coolant leak from motor"
    ],
    maintenanceInterval: "Should last 200,000-300,000+ miles. No routine maintenance except coolant changes. No brushes or transmission to maintain.",
    averageCost: "$3,000-$10,000+ (Parts: $2,000-$7,000, Labor: $1,000-$3,000). Depends on vehicle and motor type.",
    difficultyLevel: "Advanced",
    relatedParts: ["Inverter", "High-Voltage Battery", "Reduction Gear", "Motor Cooling System", "Power Electronics"],
    safetyWarnings: "High voltage and high current in motor. Generates strong magnetic fields. Only qualified EV technicians. Motor failure can cause sudden loss of power - coast to safe stop."
  },
  "charge port": {
    name: "Charge Port (Charging Inlet)",
    category: "Hybrid / EV High-Voltage System",
    function: "Provides standardized connection point for external charger to replenish battery pack energy.",
    location: "Front fender, rear quarter panel, or front grille area. Accessed via exterior door.",
    howItWorks: "Contains electrical contacts for AC (Level 1/2) or DC fast charging. Communicates with charger via pilot signal to verify connection, negotiate power level, and monitor charging. Door actuator locks port during charging. Plug-in hybrids typically AC only; EVs have AC and DC (CCS, CHAdeMO, or Tesla).",
    symptomsOfFailure: [
      "Vehicle won't charge",
      "Charging door won't open or close",
      "Slow charging speeds",
      "Charge port damaged or corroded",
      "Charging interrupted repeatedly",
      "Communication error with charger",
      "Port cover loose or broken",
      "Water intrusion"
    ],
    maintenanceInterval: "Inspect regularly for damage and corrosion. Keep contacts clean. Locking mechanism may need lubrication. No routine replacement.",
    averageCost: "$300-$1,200 (Parts: $150-$700, Labor: $150-$500). Depends on port type and features.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Onboard Charger", "High-Voltage Battery", "Charge Port Door Actuator", "Body Control Module"],
    safetyWarnings: "Never force charging connector. Ensure port is dry before plugging in. Damaged port can cause electrical shock or fire. Don't charge in standing water. Use only compatible chargers."
  },
  "regenerative braking": {
    name: "Regenerative Braking System",
    category: "Hybrid / EV High-Voltage System",
    function: "Converts vehicle kinetic energy into electrical energy during deceleration, recharging battery while providing braking force.",
    location: "Integrated with electric motor and brake system. Software-controlled by power electronics.",
    howItWorks: "When driver lifts accelerator or presses brake, motor becomes generator. Rotating wheels spin motor/generator producing AC electricity. Inverter converts to DC and charges battery. Creates electromagnetic resistance that slows vehicle. Blends with friction brakes for seamless operation. Driver can often adjust regen strength.",
    symptomsOfFailure: [
      "No regenerative braking (free-coasting)",
      "Excessive friction brake use",
      "Battery not charging during deceleration",
      "Jerky or inconsistent braking feel",
      "Brake warning light",
      "Reduced range (less energy recovery)",
      "One-pedal driving not working",
      "Regen gauge shows no activity"
    ],
    maintenanceInterval: "No separate maintenance - part of motor/inverter system. Friction brakes last longer (100,000+ miles) due to regen reducing wear.",
    averageCost: "No separate component. Failure typically indicates inverter or motor issue ($2,500-$8,000 repair).",
    difficultyLevel: "Advanced",
    relatedParts: ["Electric Motor", "Inverter", "High-Voltage Battery", "Brake System", "Brake Booster"],
    safetyWarnings: "Regen braking doesn't activate brake lights until certain deceleration threshold. Following drivers may not expect slowing. Some systems activate brake lights automatically. Regen less effective when battery full or cold."
  },
  "power electronics controller": {
    name: "Power Electronics Controller (PEC)",
    category: "Hybrid / EV High-Voltage System",
    function: "Central computer that manages all high-voltage systems, coordinating inverter, motor, battery, and charging for optimal efficiency and performance.",
    location: "Under hood or integrated with inverter module. Connected to all HV components.",
    howItWorks: "Receives inputs from accelerator pedal, brake pedal, battery management system, and motor sensors. Commands inverter to deliver precise motor control. Manages energy flow between battery, motor, and charger. Implements safety monitoring and thermal management. Optimizes efficiency and performance. Stores diagnostic codes.",
    symptomsOfFailure: [
      "Check hybrid/EV system warning",
      "Reduced power or limp mode",
      "Unable to drive in electric mode",
      "Charging issues",
      "Excessive energy consumption",
      "Cooling fan runs constantly",
      "Error codes for HV system",
      "Safety shutdown of HV system"
    ],
    maintenanceInterval: "Should last vehicle lifetime. Software updates at dealership. No routine maintenance.",
    averageCost: "$1,500-$5,000 (Parts: $800-$3,000, Programming: $200-$500, Labor: $500-$1,500).",
    difficultyLevel: "Advanced",
    relatedParts: ["Inverter", "High-Voltage Battery", "Electric Motor", "DC-DC Converter", "All HV Components"],
    safetyWarnings: "CRITICAL: PEC failure can cause loss of propulsion or thermal events. Contains high voltage and current. Only qualified EV technicians. Software corruption can brick vehicle."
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
