// U.S. Market Vehicle Database - Only makes and models available in the United States

export const carMakes = [
  "Acura", "Audi", "BMW", "Buick", "Cadillac", "Chevrolet", "Chrysler", "Dodge",
  "Ferrari", "Fiat", "Ford", "Genesis", "GMC", "Honda", "Hyundai", "Infiniti",
  "Isuzu", "Jaguar", "Jeep", "Kia", "Lamborghini", "Land Rover", "Lexus",
  "Lincoln", "Lotus", "Maserati", "Mazda", "Mercedes-Benz", "Mini", "Mitsubishi",
  "Nissan", "Pagani", "Polestar", "Porsche", "Ram", "Rivian", "Rolls-Royce",
  "Subaru", "Tesla", "Toyota", "Volkswagen", "Volvo"
];

// U.S. Market models for each make
export function getModelsForMake(make: string): string[] {
  const modelsMap: Record<string, string[]> = {
    "Acura": ["Integra", "TLX", "RLX", "RDX", "MDX", "NSX"],
    "Audi": ["A3", "A4", "A5", "A6", "A7", "A8", "Q3", "Q4 e-tron", "Q5", "Q7", "Q8", "e-tron", "R8", "RS3", "RS4", "RS5", "RS6", "RS7", "S3", "S4", "S5", "S6", "S7", "S8", "TT"],
    "BMW": ["1 Series", "2 Series", "2 Series Gran Coupe", "3 Series", "4 Series", "5 Series", "6 Series", "7 Series", "8 Series", "i3", "i4", "i7", "iX", "M2", "M3", "M4", "M5", "M8", "X1", "X2", "X3", "X4", "X5", "X6", "X7", "Z4"],
    "Buick": ["Enclave", "Encore", "Encore GX", "Envision", "LaCrosse", "Regal"],
    "Cadillac": ["CT4", "CT5", "CT6", "Escalade", "Escalade ESV", "Lyriq", "XT4", "XT5", "XT6"],
    "Chevrolet": ["Blazer", "Bolt EV", "Bolt EUV", "Camaro", "Colorado", "Corvette", "Cruze", "Equinox", "Express", "Malibu", "Silverado", "Sonic", "Spark", "Suburban", "Tahoe", "Traverse", "Trax", "Trailblazer"],
    "Chrysler": ["300", "Pacifica", "Voyager"],
    "Dodge": ["Challenger", "Charger", "Durango", "Hornet", "Journey"],
    "Ferrari": ["296 GTB", "296 GTS", "488 GTB", "488 Pista", "812 Competizione", "F8 Tributo", "Portofino", "Portofino M", "Roma", "SF90 Stradale"],
    "Fiat": ["500", "500C", "500e", "500X"],
    "Ford": ["Bronco", "Bronco Sport", "E-Transit", "EcoSport", "Edge", "Escape", "Expedition", "Explorer", "F-150", "F-150 Lightning", "F-250", "F-350", "Fiesta", "Focus", "Fusion", "Maverick", "Mustang", "Mustang Mach-E", "Ranger", "Transit", "Transit Connect"],
    "Genesis": ["Electrified GV70", "Electrified GV80", "G70", "G80", "G90", "GV60", "GV70", "GV80", "GV80 Coupe"],
    "GMC": ["Acadia", "Canyon", "Hummer EV", "Hummer H2", "Hummer H3", "Envoy", "Savana", "Sierra", "Terrain", "Yukon", "Yukon XL"],
    "Honda": ["Accord", "Civic", "CR-V", "CR-Z", "e", "Element", "Fit", "HR-V", "Insight", "Odyssey", "Passport", "Pilot", "Prelude", "Ridgeline"],
    "Hyundai": ["Accent", "Elantra", "Ioniq", "Ioniq 5", "Ioniq 6", "Kona", "Kona Electric", "Kona N", "Palisade", "Santa Cruz", "Santa Fe", "Sonata", "Tucson", "Venue", "Veloster", "Veloster N"],
    "Infiniti": ["Q45", "Q50", "Q60", "Q70", "QX50", "QX55", "QX60", "QX80", "QX85"],
    "Isuzu": ["D-Max", "Mu-X"],
    "Jaguar": ["E-PACE", "F-PACE", "F-TYPE", "I-PACE", "XE", "XF", "XJ"],
    "Jeep": ["Cherokee", "Compass", "Gladiator", "Grand Cherokee", "Grand Wagoneer", "Renegade", "Wagoneer", "Wrangler"],
    "Kia": ["Carnival", "EV6", "EV9", "Forte", "K5", "Niro", "Niro EV", "Optima", "Seltos", "Sorento", "Sportage", "Stinger", "Telluride", "Rio", "Soul"],
    "Lamborghini": ["Aventador", "Countach", "Huracán", "LM002", "Murciélago", "Revuelto", "Urus"],
    "Land Rover": ["Defender", "Discovery", "Discovery Sport", "Range Rover", "Range Rover Evoque", "Range Rover Sport", "Range Rover Velar"],
    "Lexus": ["CT", "ES", "GS", "GX", "IS", "LC", "LFA", "LS", "LX", "NX", "RX", "RC", "UX"],
    "Lincoln": ["Aviator", "Corsair", "MKC", "MKT", "MKX", "MKZ", "Navigator", "Nautilus", "Town Car", "Zephyr"],
    "Lotus": ["Elise", "Emira", "Evora", "Exige"],
    "Maserati": ["Ghibli", "Quattroporte", "Levante", "GranTurismo", "GranCabrio", "MC20"],
    "Mazda": ["CX-3", "CX-30", "CX-5", "CX-50", "CX-90", "Mazda2", "Mazda3", "Mazda6", "Miata", "MX-30", "RX-7", "RX-8"],
    "Mercedes-Benz": ["A-Class", "AMG GT", "C-Class", "CLA", "CLS", "E-Class", "EQE", "EQS", "G-Class", "GLA", "GLB", "GLC", "GLE", "GLS", "S-Class", "SLC", "SLK", "SL"],
    "Mini": ["Clubman", "Cooper", "Cooper SE", "Countryman"],
    "Mitsubishi": ["Eclipse Cross", "Mirage", "Mirage G4", "Outlander", "Outlander PHEV", "Outlander Sport"],
    "Nissan": ["370Z", "Altima", "Ariya", "Armada", "Frontier", "GT-R", "Juke", "Kicks", "Leaf", "Maxima", "Murano", "Pathfinder", "Rogue", "Sentra", "Titan", "Versa", "Z"],
    "Pagani": ["Huayra", "Imola", "Zonda"],
    "Polestar": ["1", "2", "3", "4"],
    "Porsche": ["718 Boxster", "718 Cayman", "911", "918 Spyder", "Cayenne", "Macan", "Panamera", "Taycan"],
    "Ram": ["1500", "2500", "3500", "Dakota", "ProMaster", "TRX"],
    "Rivian": ["R1S", "R1T"],
    "Rolls-Royce": ["Cullinan", "Dawn", "Ghost", "Phantom", "Wraith"],
    "Subaru": ["Ascent", "Baja", "BRZ", "Crosstrek", "Forester", "Impreza", "Justy", "Legacy", "Outback", "Solterra", "STI", "WRX"],
    "Tesla": ["Cybertruck", "Model 3", "Model S", "Model X", "Model Y", "Roadster"],
    "Toyota": ["4Runner", "86", "bZ4X", "Camry", "Corolla", "C-HR", "FJ Cruiser", "GR86", "GR Corolla", "GR Supra", "Highlander", "Land Cruiser", "Mirai", "Prius", "Prius Prime", "RAV4", "RAV4 EV", "RAV4 Prime", "Sequoia", "Sienna", "Tacoma", "Tundra", "Venza"],
    "Volkswagen": ["Arteon", "Atlas", "Atlas Cross Sport", "Beetle", "Golf", "Golf GTI", "Golf R", "ID Buzz", "ID.4", "ID.5", "Jetta", "Passat", "Rabbit", "Taos", "Tiguan"],
    "Volvo": ["C40", "S60", "S90", "V60", "V90", "XC40", "XC60", "XC90", "Polestar"],
  };

  return modelsMap[make] || [];
}
