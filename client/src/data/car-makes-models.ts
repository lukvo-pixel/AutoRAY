// Foreign Car Brands & Most Common U.S. Models Database
// Japanese, German, British, Italian, and Scandinavian Brands

export const carMakes = [
  // Japanese Brands
  "Toyota", "Honda", "Nissan", "Subaru", "Mazda", "Lexus", "Acura", "Infiniti", "Mitsubishi",
  // Korean Brands
  "Hyundai", "Kia", "Genesis",
  // German Brands
  "BMW", "Mercedes-Benz", "Audi", "Volkswagen", "Porsche", "Mini",
  // British Brands
  "Land Rover", "Jaguar",
  // Italian Brands
  "Fiat", "Alfa Romeo", "Maserati",
  // Scandinavian Brands
  "Volvo", "Polestar", "Saab"
];

// Most commonly driven U.S. models by foreign brands
export function getModelsForMake(make: string): string[] {
  const modelsMap: Record<string, string[]> = {
    // Japanese Brands
    "Toyota": [
      "Camry", "Camry Hybrid", "Corolla", "Corolla Hybrid", "RAV4", "RAV4 Hybrid", "RAV4 Prime",
      "Tacoma", "Tacoma Hybrid", "Highlander", "Highlander Hybrid", "Highlander Prime", "4Runner", "4Runner Hybrid",
      "Prius", "Prius Hybrid", "Prius Prime", "Sienna", "Sienna Hybrid", "Venza", "Venza Hybrid",
      "Land Cruiser", "GR Corolla", "GR86", "GR Supra", "C-HR", "C-HR Hybrid"
    ],
    "Honda": [
      "Civic", "Civic Hybrid", "Accord", "Accord Hybrid", "CR-V", "CR-V Hybrid", "Pilot", "Pilot Hybrid",
      "Fit", "HR-V", "Odyssey", "Ridgeline"
    ],
    "Nissan": [
      "Altima", "Altima Hybrid", "Sentra", "Rogue", "Rogue Hybrid", "Maxima",
      "Frontier", "Pathfinder", "Pathfinder Hybrid", "Murano", "Murano Hybrid",
      "Leaf", "Leaf Plus", "Ariya", "GT-R", "Kicks"
    ],
    "Subaru": [
      "Outback", "Outback Hybrid", "Forester", "Forester Hybrid", "Impreza", "Crosstrek",
      "Crosstrek Hybrid", "Crosstrek PHEV", "Legacy", "Legacy Hybrid", "Ascent", "Ascent Hybrid",
      "WRX", "BRZ", "Solterra"
    ],
    "Mazda": [
      "CX-5", "CX-5 Hybrid", "CX-30", "CX-30 PHEV", "CX-50", "CX-50 Hybrid", "CX-90", "CX-90 PHEV",
      "Mazda3", "Mazda3 Hybrid", "Mazda6", "MX-5 Miata", "MX-30 Electric", "CX-3"
    ],
    "Lexus": [
      "ES", "ES Hybrid", "RX", "RX Hybrid", "RX 500h", "NX", "NX Hybrid", "NX 450h+",
      "IS", "IS Hybrid", "UX", "UX Hybrid", "GX", "GX Hybrid", "LX", "LX Hybrid",
      "LC", "LC Hybrid", "LS", "LS Hybrid", "CT Hybrid"
    ],
    "Acura": [
      "Integra", "TLX", "TLX Hybrid", "RDX", "RDX Hybrid", "MDX", "MDX Hybrid", "RLX", "RLX Hybrid", "NSX"
    ],
    "Infiniti": [
      "Q50", "Q50 Hybrid", "Q60", "Q70", "Q70 Hybrid", "QX50", "QX55", "QX60", "QX80", "QX85",
      "Q45"
    ],
    "Mitsubishi": [
      "Outlander", "Outlander Hybrid", "Outlander PHEV", "Eclipse Cross", "Eclipse Cross PHEV",
      "Mirage", "Mitsubishi i-MiEV"
    ],

    // Korean Brands
    "Hyundai": [
      "Elantra", "Elantra Hybrid", "Sonata", "Sonata Hybrid", "Tucson", "Tucson Hybrid",
      "Santa Fe", "Santa Fe Hybrid", "Kona", "Kona Hybrid", "Ioniq 5", "Ioniq 6",
      "Palisade", "Santa Cruz", "Accent", "Venue", "Ioniq Hybrid", "Ioniq Plug-in Hybrid"
    ],
    "Kia": [
      "Soul", "Soul EV", "Sportage", "Sportage Hybrid", "Forte", "K5", "Sorento", "Sorento Hybrid",
      "Telluride", "Telluride Hybrid", "Niro", "Niro Hybrid", "Niro EV",
      "EV6", "EV9", "Seltos", "Stinger"
    ],
    "Genesis": [
      "G70", "G80", "G80 Hybrid", "G90", "GV70", "GV70 Hybrid", "GV80", "GV80 Hybrid",
      "Electrified G70", "Electrified G80", "Electrified GV70", "Electrified GV80", "GV60", "GV85 Coupe"
    ],

    // German Brands
    "BMW": [
      "3 Series", "4 Series", "5 Series", "7 Series", "X1", "X2", "X3", "X4", "X5", "X6", "X7",
      "i3", "i4", "i7", "iX", "Z4", "M440i", "M3", "M4", "M5"
    ],
    "Mercedes-Benz": [
      "C-Class", "E-Class", "GLC", "GLE", "GLA", "GLB", "S-Class", "A-Class", "CLA",
      "AMG A45", "AMG C63", "AMG E63", "EQS", "EQE", "GLS", "G-Class"
    ],
    "Audi": [
      "A4", "A4 Allroad", "A6", "Q5", "Q7", "Q3", "Q4 e-tron", "A3", "A5", "A7", "A8",
      "S4", "S5", "S6", "S7", "S8", "Q8", "e-tron", "RS3", "RS4", "RS5"
    ],
    "Volkswagen": [
      "Jetta", "Passat", "Tiguan", "Golf", "Atlas", "ID.4", "ID.5", "Taos",
      "Golf GTI", "Golf R", "Arteon", "Beetle", "Jetta GLI"
    ],
    "Porsche": [
      "911", "911 Carrera", "911 Turbo", "911 GT3", "718 Boxster", "718 Cayman",
      "Cayenne", "Cayenne E-Hybrid", "Macan", "Macan Electric", "Panamera", "Taycan"
    ],
    "Mini": [
      "Cooper", "Cooper SE", "Countryman", "Clubman"
    ],

    // British Brands
    "Land Rover": [
      "Range Rover", "Range Rover Sport", "Range Rover Evoque", "Range Rover Velar",
      "Defender", "Defender 90", "Defender 110", "Discovery", "Discovery Sport"
    ],
    "Jaguar": [
      "F-PACE", "F-TYPE", "E-PACE", "I-PACE", "XE", "XF"
    ],

    // Italian Brands
    "Fiat": [
      "500", "500C", "500e", "500X"
    ],
    "Alfa Romeo": [
      "Giulia", "Stelvio", "Tonale", "4C"
    ],
    "Maserati": [
      "Ghibli", "Ghibli Hybrid", "Levante", "Levante Hybrid", "Quattroporte", "MC20", "GranTurismo"
    ],

    // Scandinavian Brands
    "Volvo": [
      "S60", "S60 Hybrid", "S90", "S90 Hybrid", "V60", "V60 Hybrid", "V90", "V90 Hybrid",
      "XC40", "XC40 Recharge", "XC40 Plug-in Hybrid", "XC60", "XC60 Hybrid", "XC60 Recharge",
      "XC90", "XC90 Hybrid", "XC90 Recharge", "C40 Recharge"
    ],
    "Polestar": [
      "1", "1 Plug-in Hybrid", "2", "2 Electric", "3", "3 Electric", "4", "4 Electric"
    ],
    "Saab": [
      "9-3", "9-5", "9-3X", "9-5X", "900", "9000"
    ]
  };

  return modelsMap[make] || [];
}
