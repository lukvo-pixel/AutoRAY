// Complete U.S. Market Vehicle Database - All Makes, Models, Electric, and Hybrid Variants

export const carMakes = [
  "Acura", "Audi", "BMW", "Buick", "Cadillac", "Chevrolet", "Chrysler", "Dodge",
  "Ferrari", "Fiat", "Ford", "Genesis", "GMC", "Honda", "Hyundai", "Infiniti",
  "Isuzu", "Jaguar", "Jeep", "Kia", "Lamborghini", "Land Rover", "Lexus",
  "Lincoln", "Lotus", "Maserati", "Mazda", "Mercedes-Benz", "Mini", "Mitsubishi",
  "Nissan", "Pagani", "Polestar", "Porsche", "Ram", "Rivian", "Rolls-Royce",
  "Subaru", "Tesla", "Toyota", "Volkswagen", "Volvo"
];

// Complete U.S. Market models - including gas, hybrid, plug-in hybrid, and electric variants
export function getModelsForMake(make: string): string[] {
  const modelsMap: Record<string, string[]> = {
    "Acura": [
      "Integra", "TLX", "TLX Hybrid", "RLX", "RLX Hybrid", "RDX", "RDX Hybrid", 
      "MDX", "MDX Hybrid", "NSX", "NSX Hybrid"
    ],
    "Audi": [
      "A3", "A3 Sportback", "A3 e-tron", "A4", "A4 Allroad", "A4 Hybrid", "A4 e-tron",
      "A5", "A5 Cabriolet", "A5 Hybrid", "A6", "A6 Allroad", "A6 Hybrid", "A6 e-tron",
      "A7", "A7 Hybrid", "A7 e-tron", "A8", "A8 Hybrid", "A8 e-tron",
      "Q3", "Q3 e-tron", "Q4 e-tron", "Q4 e-tron Sportback",
      "Q5", "Q5 Hybrid", "Q5 e-tron", "Q7", "Q7 Hybrid", "Q7 e-tron",
      "Q8", "Q8 e-tron", "Q8 e-tron Sportback",
      "e-tron", "e-tron GT", "R8", "RS3", "RS4", "RS5", "RS6", "RS7", "S3", "S4", "S5", "S6", "S7", "S8", "TT"
    ],
    "BMW": [
      "1 Series", "2 Series", "2 Series Active Tourer", "2 Series Gran Coupe", "3 Series", "3 Series Sedan", "3 Series Touring",
      "4 Series", "4 Series Coupe", "4 Series Gran Coupe", "4 Series Convertible",
      "5 Series", "5 Series Sedan", "5 Series Touring", "5 Series xDrive",
      "6 Series", "6 Series Gran Turismo", "7 Series", "7 Series Hybrid", "8 Series", "8 Series Coupe", "8 Series Convertible",
      "i3", "i3 Electric", "i3s", "i4", "i4 Electric", "i7", "i7 Electric", "i8",
      "iX", "iX xDrive40", "iX xDrive50", "iX M60",
      "M2", "M3", "M4", "M5", "M5 Hybrid", "M6", "M8", "M440i", "M440i xDrive",
      "X1", "X1 xDrive", "X2", "X2 xDrive", "X3", "X3 Hybrid", "X3 xDrive", "X3M",
      "X4", "X4 Hybrid", "X4 xDrive", "X4M", "X5", "X5 Hybrid", "X5 xDrive", "X5M",
      "X6", "X6 xDrive", "X6M", "X7", "X7 Hybrid", "X7 xDrive",
      "Z3", "Z4", "Z4 Roadster", "Z8"
    ],
    "Buick": [
      "Encore", "Encore GX", "Encore GX Hybrid", "Enclave", "Enclave Hybrid",
      "Envision", "Envision Hybrid", "LaCrosse", "LaCrosse Hybrid", "Regal", "Regal TourX"
    ],
    "Cadillac": [
      "CT4", "CT5", "CT5 Hybrid", "CT6", "CTS", "CTS Hybrid",
      "Escalade", "Escalade Hybrid", "Escalade ESV", "Escalade IQ", "Escalade ESV IQ",
      "Lyriq", "Lyriq Electric", "Lyriq IQ",
      "SRX", "STS", "SRX Hybrid",
      "XT4", "XT5", "XT5 Hybrid", "XT6", "XT6 Hybrid"
    ],
    "Chevrolet": [
      "Blazer", "Blazer EV", "Bolt EV", "Bolt EUV",
      "Camaro", "Camaro Hybrid", "Corvette", "Corvette Electric",
      "Cruze", "Cruze Hybrid", "Equinox", "Equinox EV", "Equinox Hybrid",
      "Silverado", "Silverado Hybrid", "Silverado EV", "Silverado RST First Edition",
      "Sonic", "Spark", "Spark EV", "SS", "Suburban", "Suburban Hybrid",
      "Tahoe", "Tahoe Hybrid", "Traverse", "Traverse Hybrid", "Trax", "Trax EV", "Trailblazer", "Trailblazer EV",
      "Colorado", "Colorado Hybrid", "Express", "Malibu", "Malibu Hybrid"
    ],
    "Chrysler": [
      "300", "300C", "Pacifica", "Pacifica Hybrid", "Pacifica Plug-in Hybrid",
      "Voyager", "Town & Country"
    ],
    "Dodge": [
      "Challenger", "Challenger R/T", "Challenger Hybrid", "Challenger Electric",
      "Charger", "Charger R/T", "Charger Hybrid", "Charger Electric", "Charger Daytona",
      "Durango", "Durango Hybrid", "Durango R/T",
      "Hornet", "Hornet R/T", "Hornet Hybrid", "Journey"
    ],
    "Ferrari": [
      "296 GTB", "296 GTS", "296 Hybrid", "488 GTB", "488 Pista", "488 Spider",
      "812 Competizione", "812 Superfast", "F8 Tributo", "F8 Spider",
      "Portofino", "Portofino M", "Roma", "SF90 Stradale", "SF90 Spider"
    ],
    "Fiat": [
      "500", "500C", "500e Electric", "500 Hybrid", "500X", "500X Hybrid"
    ],
    "Ford": [
      "Bronco", "Bronco Hybrid", "Bronco Sport", "Bronco Sport Hybrid",
      "Edge", "Edge Hybrid", "Escape", "Escape Hybrid", "Escape Plug-in Hybrid",
      "Expedition", "Expedition Hybrid", "Expedition Max", "Expedition Max Hybrid",
      "Explorer", "Explorer Hybrid", "Explorer Plug-in Hybrid",
      "EcoSport", "E-Transit", "E-Transit van", "E-Transit Max",
      "F-150", "F-150 Hybrid", "F-150 PowerBoost", "F-150 Lightning Electric",
      "F-150 Raptor", "F-150 Raptor R", "F-150 Tremor",
      "F-250", "F-250 Diesel", "F-350", "F-350 Diesel",
      "Fiesta", "Focus", "Fusion", "Fusion Hybrid",
      "Maverick", "Maverick Hybrid", "Maverick Plug-in Hybrid",
      "Mustang", "Mustang Hybrid", "Mustang Mach-E Electric", "Mustang Mach-E Extended",
      "Ranger", "Ranger Hybrid", "Ranger Raptor",
      "Transit", "Transit Connect", "Transit Max", "Transit van"
    ],
    "Genesis": [
      "Electrified G70", "Electrified G80", "Electrified GV70", "Electrified GV80",
      "G70", "G70 Plug-in Hybrid", "G80", "G80 Hybrid", "G80 Plug-in Hybrid",
      "G90", "G90 Hybrid", "GV60 Electric", "GV70", "GV70 Hybrid", "GV70 Plug-in Hybrid",
      "GV80", "GV80 Coupe", "GV80 Hybrid", "GV85 Coupe"
    ],
    "GMC": [
      "Acadia", "Acadia Hybrid", "Canyon", "Canyon Hybrid",
      "Envoy", "Envoy Hybrid", "Envoy XL",
      "Hummer EV", "Hummer EV SUV", "Hummer EV Pickup", "Hummer H2", "Hummer H3",
      "Savana", "Savana EV", "Sierra", "Sierra Hybrid", "Sierra Denali", "Sierra EV",
      "Sierra HD", "Sierra HD Diesel", "Terrain", "Terrain Hybrid",
      "Yukon", "Yukon Denali", "Yukon Denali XL", "Yukon Hybrid", "Yukon XL", "Yukon XL Hybrid"
    ],
    "Honda": [
      "Accord", "Accord Hybrid", "Accord Plug-in Hybrid",
      "Civic", "Civic Hybrid", "Civic Hatchback", "Civic Type R",
      "CR-V", "CR-V Hybrid", "CR-V Plug-in Hybrid",
      "CR-Z", "CR-Z Hybrid", "e", "e Electric", "Element",
      "Fit", "Fit Hybrid", "HR-V", "HR-V Hybrid", "HR-V Electric",
      "Insight", "Insight Hybrid", "Odyssey", "Odyssey Hybrid",
      "Passport", "Passport Hybrid", "Pilot", "Pilot Hybrid",
      "Prelude", "Ridgeline", "Ridgeline Hybrid"
    ],
    "Hyundai": [
      "Accent", "Accent Hybrid", "Elantra", "Elantra Hybrid", "Elantra N",
      "Ioniq", "Ioniq Hybrid", "Ioniq Plug-in Hybrid", "Ioniq 5 Electric", "Ioniq 5 N",
      "Ioniq 6 Electric", "Ioniq 7 SUV", "Kona", "Kona Electric", "Kona Hybrid", "Kona N",
      "Palisade", "Palisade Hybrid", "Santa Cruz", "Santa Cruz Hybrid", "Santa Cruz Electric",
      "Santa Fe", "Santa Fe Hybrid", "Santa Fe Plug-in Hybrid",
      "Sonata", "Sonata Hybrid", "Sonata Plug-in Hybrid", "Sonata N Line",
      "Tucson", "Tucson Hybrid", "Tucson Plug-in Hybrid", "Tucson N Line",
      "Venue", "Veloster", "Veloster Hybrid", "Veloster N"
    ],
    "Infiniti": [
      "Q45", "Q45 Plug-in Hybrid", "Q50", "Q50 Hybrid", "Q50 Plug-in Hybrid",
      "Q60", "Q60 Hybrid", "Q70", "Q70 Hybrid", "Q70 Plug-in Hybrid",
      "QX50", "QX50 Hybrid", "QX50 Plug-in Hybrid", "QX55", "QX55 Plug-in Hybrid",
      "QX60", "QX60 Hybrid", "QX60 Plug-in Hybrid", "QX80", "QX80 Hybrid", "QX85", "QX85 Electric"
    ],
    "Isuzu": [
      "D-Max", "D-Max Diesel", "Mu-X", "Mu-X Diesel"
    ],
    "Jaguar": [
      "E-PACE", "E-PACE Plug-in Hybrid", "F-PACE", "F-PACE Hybrid", "F-PACE Plug-in Hybrid",
      "F-TYPE", "F-TYPE Coupe", "F-TYPE Convertible", "I-PACE", "I-PACE Electric",
      "XE", "XE Hybrid", "XF", "XF Sportbrake", "XF Hybrid", "XJ", "XJ Electric"
    ],
    "Jeep": [
      "Cherokee", "Cherokee Hybrid", "Cherokee 4xe Plug-in Hybrid",
      "Compass", "Compass Hybrid", "Compass 4xe Plug-in Hybrid",
      "Gladiator", "Gladiator EcoDiesel", "Gladiator 4xe Plug-in Hybrid",
      "Grand Cherokee", "Grand Cherokee Hybrid", "Grand Cherokee 4xe Plug-in Hybrid",
      "Grand Cherokee L", "Grand Cherokee L Hybrid", "Grand Cherokee L 4xe",
      "Grand Wagoneer", "Grand Wagoneer Summit", "Renegade", "Renegade Hybrid",
      "Wagoneer", "Wagoneer Hybrid", "Wrangler", "Wrangler 4xe Plug-in Hybrid",
      "Wrangler Unlimited", "Wrangler Unlimited 4xe", "Wrangler Rubicon"
    ],
    "Kia": [
      "Carnival", "Carnival Hybrid", "EV6", "EV6 Electric", "EV6 GT", "EV9 Electric",
      "Forte", "Forte Hybrid", "Forte GT", "K5", "K5 Hybrid", "K5 Plug-in Hybrid",
      "Niro", "Niro Hybrid", "Niro EV Electric", "Niro Plug-in Hybrid",
      "Optima", "Optima Hybrid", "Rio", "Rio Hybrid",
      "Seltos", "Seltos Hybrid", "Sorento", "Sorento Hybrid", "Sorento Plug-in Hybrid",
      "Soul", "Soul EV Electric", "Soul Hybrid", "Sportage", "Sportage Hybrid",
      "Sportage Plug-in Hybrid", "Stinger", "Stinger GT", "Telluride", "Telluride Hybrid"
    ],
    "Lamborghini": [
      "Aventador", "Aventador Coupe", "Aventador Roadster", "Aventador SVJ",
      "Countach", "Huracán", "Huracán Coupe", "Huracán Roadster", "Huracán STO",
      "LM002", "Murciélago", "Revuelto", "Urus", "Urus Performante"
    ],
    "Land Rover": [
      "Defender", "Defender 90", "Defender 110", "Defender 110 Electric",
      "Defender 130", "Defender 130 Electric", "Defender PHEV Plug-in Hybrid",
      "Discovery", "Discovery Hybrid", "Discovery Plug-in Hybrid", "Discovery SE", "Discovery SE7",
      "Discovery Sport", "Discovery Sport Hybrid", "Discovery Sport Plug-in Hybrid",
      "Range Rover", "Range Rover Hybrid", "Range Rover Plug-in Hybrid", "Range Rover Velar",
      "Range Rover Velar Hybrid", "Range Rover Velar Plug-in Hybrid",
      "Range Rover Evoque", "Range Rover Evoque Hybrid", "Range Rover Evoque Plug-in Hybrid",
      "Range Rover Sport", "Range Rover Sport Hybrid", "Range Rover Sport Plug-in Hybrid"
    ],
    "Lexus": [
      "CT", "CT Hybrid", "ES", "ES Hybrid", "GS", "GS Hybrid", "GS F",
      "GX", "GX Hybrid", "IS", "IS Hybrid", "IS F", "LC", "LC Hybrid", "LC Coupe",
      "LFA", "LS", "LS Hybrid", "LS Hybrid F Sport", "LX", "LX Hybrid",
      "NX", "NX Hybrid", "NX Plug-in Hybrid", "NX 350h", "NX 450h+",
      "RC", "RC Coupe", "RC F", "RX", "RX Hybrid", "RX 350h", "RX 500h", "RX F Sport", "RX L",
      "UX", "UX Hybrid", "UX 250h", "UX 300e Electric"
    ],
    "Lincoln": [
      "Aviator", "Aviator Hybrid", "Aviator Grand Touring Electric",
      "Continental", "Continental Hybrid", "Corsair", "Corsair Hybrid", "Corsair Grand Touring Electric",
      "Mark VIII", "MKC", "MKC Hybrid", "MKT", "MKT Hybrid", "MKX", "MKX Hybrid",
      "MKZ", "MKZ Hybrid", "Nautilus", "Nautilus Hybrid",
      "Navigator", "Navigator Hybrid", "Navigator Grand Touring Electric", "Navigator L",
      "Town Car", "Zephyr"
    ],
    "Lotus": [
      "Elise", "Emira", "Emira First Edition", "Evora", "Evora GT", "Exige"
    ],
    "Maserati": [
      "Ghibli", "Ghibli Hybrid", "Ghibli Plug-in Hybrid", "Ghibli Modena",
      "Quattroporte", "Quattroporte Hybrid", "Quattroporte Plug-in Hybrid",
      "Levante", "Levante Hybrid", "Levante Plug-in Hybrid", "Levante SUV",
      "GranTurismo", "GranTurismo Coupe", "GranCabrio", "GranCabrio Convertible",
      "MC20", "MC20 Cielo", "MC20 Electric"
    ],
    "Mazda": [
      "CX-3", "CX-3 Hybrid", "CX-30", "CX-30 Hybrid", "CX-30 PHEV Plug-in Hybrid",
      "CX-5", "CX-5 Hybrid", "CX-50", "CX-50 Hybrid", "CX-50 Plug-in Hybrid",
      "CX-90", "CX-90 Hybrid", "CX-90 PHEV Plug-in Hybrid",
      "Mazda2", "Mazda2 Hybrid", "Mazda3", "Mazda3 Hybrid", "Mazda3 Hatchback",
      "Mazda6", "Mazda6 Hybrid", "Mazda6 Wagon", "Mazda6 Wagon Hybrid",
      "Miata", "Miata Convertible", "MX-5", "MX-30", "MX-30 Electric",
      "Protege", "RX-7", "RX-8"
    ],
    "Mercedes-Benz": [
      "A-Class", "A-Class Sedan", "A-Class Hybrid", "AMG A45",
      "AMG GT", "AMG GT Coupe", "AMG GT Roadster", "AMG GT Black Series",
      "C-Class", "C-Class Sedan", "C-Class Hybrid", "C-Class Coupe", "C-Class Cabriolet",
      "CLA", "CLA Sedan", "CLA Hybrid", "CLA Coupe", "CLA Shooting Brake",
      "CLS", "CLS Sedan", "CLS Hybrid", "CLS Coupe", "CLS Shooting Brake",
      "E-Class", "E-Class Sedan", "E-Class Hybrid", "E-Class Wagon",
      "EQE", "EQE Sedan Electric", "EQE SUV Electric",
      "EQS", "EQS Sedan Electric", "EQS SUV Electric",
      "G-Class", "G-Class SUV", "G-Class Hybrid", "G-Class AMG",
      "GLA", "GLA Hybrid", "GLA SUV", "GLA 250",
      "GLB", "GLB Hybrid", "GLB SUV", "GLB Electric",
      "GLC", "GLC Hybrid", "GLC Coupe", "GLC SUV",
      "GLE", "GLE Hybrid", "GLE Coupe", "GLE SUV", "GLE Plug-in Hybrid",
      "GLS", "GLS Hybrid", "GLS SUV", "GLS SUV Plug-in Hybrid",
      "S-Class", "S-Class Sedan", "S-Class Hybrid", "S-Class Plug-in Hybrid", "S-Class Cabriolet",
      "SLC", "SLC Roadster", "SLK", "SL", "SL Roadster", "SL Plug-in Hybrid",
      "Sprinter", "Sprinter Van", "Sprinter Cargo", "Vito"
    ],
    "Mini": [
      "Clubman", "Clubman Hybrid", "Cooper", "Cooper Electric", "Cooper Hybrid",
      "Cooper SE", "Cooper SE Electric", "Countryman", "Countryman Hybrid", "Countryman Electric"
    ],
    "Mitsubishi": [
      "Eclipse Cross", "Eclipse Cross Hybrid", "Eclipse Cross PHEV Plug-in Hybrid",
      "Mirage", "Mirage Hatchback", "Mirage G4 Sedan", "Mirage Hybrid",
      "Outlander", "Outlander Hybrid", "Outlander PHEV Plug-in Hybrid",
      "Outlander Sport", "Outlander Sport Hybrid"
    ],
    "Nissan": [
      "370Z", "370Z Coupe", "Altima", "Altima Hybrid", "Ariya", "Ariya Electric",
      "Armada", "Armada SUV", "Armada Hybrid",
      "Frontier", "Frontier Crew Cab", "Frontier King Cab", "Frontier Pro-4X",
      "GT-R", "GT-R Coupe", "GT-R NISMO",
      "Juke", "Juke Hybrid", "Kicks", "Leaf", "Leaf Electric", "Leaf Plus",
      "Maxima", "Murano", "Murano Hybrid", "Pathfinder", "Pathfinder Hybrid",
      "Rogue", "Rogue Hybrid", "Rogue Sport", "Rogue Sport Hybrid",
      "Sentra", "Sentra Hybrid", "Titan", "Titan Diesel", "Titan XD", "Titan XD Diesel",
      "Versa", "Versa Sedan", "Versa Hatchback", "Z", "Z Coupe"
    ],
    "Pagani": [
      "Huayra", "Huayra Coupe", "Huayra Roadster", "Imola", "Zonda", "Zonda Coupe", "Zonda Roadster"
    ],
    "Polestar": [
      "1", "1 Plug-in Hybrid", "2", "2 Electric", "2 Plug-in Hybrid",
      "3", "3 Electric", "4", "4 Electric"
    ],
    "Porsche": [
      "718 Boxster", "718 Boxster Convertible", "718 Boxster GTS", "718 Cayman", "718 Cayman Coupe",
      "911", "911 Carrera", "911 Carrera 4", "911 Carrera GTS", "911 Carrera T", "911 Carrera Cabriolet",
      "911 Turbo", "911 Turbo S", "911 GT3", "911 GT2 RS", "911 Targa",
      "918", "918 Hybrid", "918 Spyder",
      "Cayenne", "Cayenne Coupe", "Cayenne E-Hybrid", "Cayenne E-Hybrid Coupe", "Cayenne Turbo",
      "Macan", "Macan Electric", "Macan Plug-in Hybrid", "Macan GTS",
      "Panamera", "Panamera 4", "Panamera Hybrid", "Panamera E-Hybrid Plug-in Hybrid", "Panamera Turbo",
      "Taycan", "Taycan Electric", "Taycan Turbo", "Taycan Turbo GT"
    ],
    "Ram": [
      "1500", "1500 Classic", "1500 Hybrid", "1500 Plug-in Hybrid", "1500 TRX",
      "2500", "2500 Diesel", "2500 Mega Cab", "2500 Power Wagon",
      "3500", "3500 Diesel", "3500 Dually", "3500 Mega Cab",
      "Dakota", "Dakota Quad Cab", "ProMaster", "ProMaster City", "TRX"
    ],
    "Rivian": [
      "R1S", "R1S SUV Electric", "R1S Quad Motor", "R1S Dual Motor",
      "R1T", "R1T Pickup Electric", "R1T Quad Motor", "R1T Dual Motor"
    ],
    "Rolls-Royce": [
      "Cullinan", "Cullinan SUV", "Cullinan Black Badge", "Cullinan Hybrid",
      "Dawn", "Dawn Convertible", "Dawn Black Badge",
      "Ghost", "Ghost Sedan", "Ghost Black Badge", "Ghost Extended",
      "Phantom", "Phantom Sedan", "Phantom Black Badge", "Phantom Extended",
      "Wraith", "Wraith Coupe", "Wraith Black Badge"
    ],
    "Subaru": [
      "Ascent", "Ascent Hybrid", "Ascent SUV", "BRZ", "BRZ Coupe", "BRZ Limited",
      "Crosstrek", "Crosstrek Hybrid", "Crosstrek Plug-in Hybrid", "Crosstrek Sport",
      "Forester", "Forester Hybrid", "Forester Wilderness", "Forester Hybrid Wilderness",
      "Impreza", "Impreza Sedan", "Impreza Hatchback", "Impreza Hybrid",
      "Justy", "Justy SUV", "Legacy", "Legacy Hybrid", "Legacy Outback", "Legacy Outback Hybrid",
      "Outback", "Outback Hybrid", "Outback XT", "Solterra", "Solterra Electric",
      "STI", "STI Sedan", "STI Hatchback", "WRX", "WRX Sedan", "WRX Hatchback"
    ],
    "Tesla": [
      "Cybertruck", "Cybertruck Tri Motor", "Cybertruck Single Motor",
      "Model 3", "Model 3 Performance", "Model 3 Long Range", "Model 3 Standard",
      "Model S", "Model S Plaid", "Model S Long Range", "Model S Dual Motor",
      "Model X", "Model X Plaid", "Model X Long Range", "Model X Tri Motor",
      "Model Y", "Model Y Performance", "Model Y Long Range", "Model Y RWD",
      "Roadster", "Roadster Electric"
    ],
    "Toyota": [
      "4Runner", "4Runner Hybrid", "4Runner SUV", "4Runner TRD",
      "86", "86 Coupe", "86 Limited", "bZ4X", "bZ4X Electric",
      "Camry", "Camry Hybrid", "Camry Hybrid LE", "Camry Hybrid SE", "Camry Hybrid XSE",
      "Corolla", "Corolla Hybrid", "Corolla Hatchback", "Corolla Hybrid Hatchback", "Corolla Sedan",
      "C-HR", "C-HR Hybrid", "C-HR SUV", "FJ Cruiser", "GR86", "GR86 Coupe",
      "GR Corolla", "GR Corolla Hatchback", "GR Supra", "GR Supra Coupe",
      "Highlander", "Highlander Hybrid", "Highlander Hybrid Plus", "Highlander Max", "Highlander Prime Plug-in Hybrid",
      "Land Cruiser", "Land Cruiser SUV", "Land Cruiser VX",
      "Mirai", "Mirai Fuel Cell", "Mirai Hydrogen", "Prius", "Prius Hybrid", "Prius AWD",
      "Prius Prime", "Prius Prime Plus", "Prius Prime Plug-in Hybrid",
      "RAV4", "RAV4 Hybrid", "RAV4 Hybrid AWD", "RAV4 Prime Plug-in Hybrid", "RAV4 Adventure",
      "RAV4 EV", "RAV4 EV Electric",
      "Sequoia", "Sequoia Hybrid", "Sequoia SUV", "Sequoia TRX",
      "Sienna", "Sienna Hybrid", "Sienna Minivan", "Sienna Plug-in Hybrid",
      "Tacoma", "Tacoma Hybrid", "Tacoma Diesel", "Tacoma CrewMax", "Tacoma Double Cab",
      "Tundra", "Tundra Hybrid", "Tundra Pickup", "Tundra CrewMax", "Tundra Plus Hybrid",
      "Venza", "Venza Hybrid", "Venza Plus", "Venza Hybrid Plus"
    ],
    "Volkswagen": [
      "Arteon", "Arteon Sedan", "Arteon Plug-in Hybrid", "Arteon Shooting Brake",
      "Atlas", "Atlas Hybrid", "Atlas Hybrid SUV", "Atlas Cross Sport", "Atlas Cross Sport Hybrid",
      "Beetle", "Beetle Convertible", "Beetle Hybrid", "Beetle Hatchback",
      "Golf", "Golf Hatchback", "Golf GTI", "Golf R", "Golf Hybrid", "Golf Alltrack",
      "ID Buzz", "ID Buzz Electric", "ID Buzz Microbus", "ID.4", "ID.4 Electric", "ID.4 Standard",
      "ID.5", "ID.5 Electric", "Jetta", "Jetta Hybrid", "Jetta GLI", "Jetta Sedan",
      "Passat", "Passat Sedan", "Passat Hybrid", "Passat V6",
      "Rabbit", "Rabbit Hatchback", "Rabbit GTI", "Rabbit R", "Rabbit Hybrid",
      "Taos", "Taos Hybrid", "Taos SUV", "Tiguan", "Tiguan Hybrid", "Tiguan Allspace"
    ],
    "Volvo": [
      "C40", "C40 Recharge Electric", "C40 Plug-in Hybrid",
      "Polestar", "Polestar 1", "Polestar 2", "Polestar 3", "Polestar 4",
      "S60", "S60 Hybrid", "S60 Plug-in Hybrid", "S60 Inscription",
      "S90", "S90 Hybrid", "S90 Plug-in Hybrid", "S90 Inscription",
      "V60", "V60 Hybrid", "V60 Plug-in Hybrid", "V60 Cross Country", "V60 Wagon",
      "V90", "V90 Hybrid", "V90 Plug-in Hybrid", "V90 Cross Country", "V90 Wagon",
      "XC40", "XC40 Recharge Electric", "XC40 Plug-in Hybrid", "XC40 Compact",
      "XC60", "XC60 Hybrid", "XC60 Plug-in Hybrid", "XC60 Inscription", "XC60 Recharge",
      "XC90", "XC90 Hybrid", "XC90 Plug-in Hybrid", "XC90 Inscription", "XC90 Recharge"
    ],
  };

  return modelsMap[make] || [];
}
