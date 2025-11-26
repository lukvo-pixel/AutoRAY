// Trendy & Reliable U.S. Market Vehicle Database - Current Models 2024-2025

export const carMakes = [
  "Acura", "Audi", "BMW", "Buick", "Cadillac", "Chevrolet", "Chrysler", "Dodge",
  "Ford", "Genesis", "GMC", "Honda", "Hyundai", "Infiniti", "Jaguar", "Jeep",
  "Kia", "Land Rover", "Lexus", "Lincoln", "Maserati", "Mazda", "Mercedes-Benz",
  "Mini", "Mitsubishi", "Nissan", "Porsche", "Ram", "Rivian", "Subaru", "Tesla",
  "Toyota", "Volkswagen", "Volvo"
];

// Trendy & Reliable U.S. Models - Current Generation, Hybrid/EV Focus
export function getModelsForMake(make: string): string[] {
  const modelsMap: Record<string, string[]> = {
    "Acura": ["Integra", "TLX", "TLX Hybrid", "RDX", "RDX Hybrid", "MDX", "MDX Hybrid"],
    "Audi": ["A4", "A4 Allroad", "A6", "Q3", "Q4 e-tron", "Q5", "Q7", "S4", "S5"],
    "BMW": ["3 Series", "4 Series", "5 Series", "7 Series", "X1", "X3", "X5", "i4", "iX", "M440i"],
    "Buick": ["Encore", "Encore GX", "Enclave", "Envision"],
    "Cadillac": ["CT4", "CT5", "Escalade", "Lyriq", "XT4", "XT5", "XT6"],
    "Chevrolet": ["Blazer", "Bolt EV", "Bolt EUV", "Camaro", "Corvette", "Equinox EV", "Silverado", "Tahoe", "Traverse", "Trax", "Trailblazer"],
    "Chrysler": ["Pacifica", "Pacifica Hybrid"],
    "Dodge": ["Challenger", "Charger", "Durango", "Hornet"],
    "Ford": ["Bronco", "Bronco Sport", "Edge", "Escape", "Escape Hybrid", "Escape PHEV", "Expedition", "Explorer", "F-150", "F-150 Hybrid", "F-150 Lightning", "Maverick", "Maverick Hybrid", "Mustang", "Mustang Mach-E", "Ranger"],
    "Genesis": ["G70", "G80", "G90", "GV70", "GV80", "Electrified G70", "Electrified G80", "Electrified GV70", "Electrified GV80"],
    "GMC": ["Acadia", "Canyon", "Sierra", "Sierra Denali", "Terrain", "Yukon", "Yukon Denali", "Hummer EV"],
    "Honda": ["Accord", "Accord Hybrid", "Civic", "Civic Hybrid", "CR-V", "CR-V Hybrid", "Fit", "HR-V", "Odyssey", "Pilot", "Pilot Hybrid"],
    "Hyundai": ["Accent", "Elantra", "Elantra Hybrid", "Ioniq 5", "Ioniq 6", "Kona", "Kona Electric", "Kona Hybrid", "Palisade", "Santa Cruz", "Santa Fe", "Santa Fe Hybrid", "Sonata", "Sonata Hybrid", "Tucson", "Tucson Hybrid", "Venue"],
    "Infiniti": ["Q50", "Q50 Hybrid", "Q60", "Q70", "QX50", "QX55", "QX60", "QX80"],
    "Jaguar": ["F-PACE", "F-TYPE", "E-PACE", "I-PACE"],
    "Jeep": ["Cherokee", "Cherokee 4xe", "Compass", "Compass 4xe", "Grand Cherokee", "Grand Cherokee 4xe", "Gladiator", "Gladiator 4xe", "Renegade", "Wrangler", "Wrangler 4xe"],
    "Kia": ["EV6", "EV9", "Forte", "K5", "Niro", "Niro EV", "Niro Hybrid", "Seltos", "Sorento", "Sorento Hybrid", "Soul", "Soul EV", "Sportage", "Stinger", "Telluride", "Telluride Hybrid"],
    "Land Rover": ["Defender", "Defender PHEV", "Discovery", "Discovery Sport", "Range Rover", "Range Rover Evoque", "Range Rover Sport", "Range Rover Velar"],
    "Lexus": ["CT Hybrid", "ES", "ES Hybrid", "GX", "GX Hybrid", "IS", "IS Hybrid", "LC", "LC Hybrid", "LS", "LS Hybrid", "LX", "LX Hybrid", "NX", "NX Hybrid", "NX 450h+", "RX", "RX Hybrid", "RX 500h", "UX", "UX Hybrid"],
    "Lincoln": ["Aviator", "Aviator Hybrid", "Corsair", "Corsair Hybrid", "MKZ", "MKZ Hybrid", "Navigator", "Navigator Hybrid"],
    "Maserati": ["Ghibli", "Ghibli Hybrid", "Levante", "Levante Hybrid", "Quattroporte", "Quattroporte Hybrid"],
    "Mazda": ["CX-3", "CX-30", "CX-30 PHEV", "CX-5", "CX-5 Hybrid", "CX-50", "CX-50 Hybrid", "CX-90", "CX-90 PHEV", "Mazda3", "Mazda3 Hybrid", "Mazda6", "MX-5 Miata", "MX-30 Electric"],
    "Mercedes-Benz": ["A-Class", "AMG A45", "C-Class", "C-Class Hybrid", "CLA", "E-Class", "E-Class Hybrid", "EQE", "EQS", "G-Class", "GLA", "GLB", "GLC", "GLC Hybrid", "GLE", "GLE Hybrid", "GLE Coupe", "GLS", "S-Class", "S-Class Hybrid"],
    "Mini": ["Cooper", "Cooper SE Electric", "Countryman", "Countryman Hybrid"],
    "Mitsubishi": ["Eclipse Cross", "Eclipse Cross PHEV", "Mirage", "Outlander", "Outlander Hybrid", "Outlander PHEV"],
    "Nissan": ["Altima", "Altima Hybrid", "Ariya", "Frontier", "GT-R", "Kicks", "Leaf", "Leaf Plus", "Maxima", "Murano", "Murano Hybrid", "Pathfinder", "Pathfinder Hybrid", "Rogue", "Rogue Hybrid", "Sentra"],
    "Porsche": ["718 Boxster", "718 Cayman", "911", "911 Carrera", "911 Turbo", "911 GT3", "Cayenne", "Cayenne E-Hybrid", "Macan", "Macan Electric", "Panamera", "Panamera E-Hybrid", "Taycan", "Taycan Turbo"],
    "Ram": ["1500", "1500 Hybrid", "1500 TRX", "2500", "2500 Diesel", "3500"],
    "Rivian": ["R1T", "R1T Quad Motor", "R1S", "R1S Quad Motor"],
    "Subaru": ["Ascent", "Ascent Hybrid", "BRZ", "Crosstrek", "Crosstrek Hybrid", "Crosstrek PHEV", "Forester", "Forester Hybrid", "Impreza", "Legacy", "Legacy Hybrid", "Outback", "Outback Hybrid", "Solterra", "WRX"],
    "Tesla": ["Cybertruck", "Model 3", "Model S", "Model X", "Model Y", "Roadster"],
    "Toyota": ["4Runner", "4Runner Hybrid", "Camry", "Camry Hybrid", "Corolla", "Corolla Hybrid", "C-HR", "C-HR Hybrid", "GR Corolla", "GR86", "GR Supra", "Highlander", "Highlander Hybrid", "Highlander Prime", "Land Cruiser", "Mirai", "Prius", "Prius Hybrid", "Prius AWD-e", "Prius Prime", "RAV4", "RAV4 Hybrid", "RAV4 Prime", "RAV4 EV", "Sequoia", "Sequoia Hybrid", "Sienna", "Sienna Hybrid", "Tacoma", "Tacoma Hybrid", "Tundra", "Tundra Hybrid", "Venza", "Venza Hybrid"],
    "Volkswagen": ["Arteon", "Arteon PHEV", "Atlas", "Beetle", "Golf", "Golf GTI", "Golf R", "ID.4", "ID.5", "Jetta", "Jetta GLI", "Passat", "Taos", "Tiguan"],
    "Volvo": ["C40 Recharge", "S60", "S60 Hybrid", "S90", "S90 Hybrid", "V60", "V60 Hybrid", "V90", "V90 Hybrid", "XC40", "XC40 Recharge", "XC40 Plug-in Hybrid", "XC60", "XC60 Hybrid", "XC60 Recharge", "XC90", "XC90 Hybrid", "XC90 Recharge"],
  };

  return modelsMap[make] || [];
}
