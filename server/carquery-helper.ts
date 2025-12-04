// Helper function to fetch vehicle specs from CarQuery API
export async function fetchFromCarQuery(year: number, make: string, model: string) {
  console.log(`[Performance API] Calling CarQuery for ${year} ${make} ${model}`);
  
  try {
    const params = new URLSearchParams({
      cmd: 'getModel',
      make: make.toLowerCase(),
      model: model.toLowerCase(),
      year: year.toString(),
    });

    const response = await fetch(`https://www.carqueryapi.com/api/0.1/?${params}`, {
      signal: AbortSignal.timeout(5000)
    });

    if (!response.ok) {
      throw new Error(`CarQuery API error: ${response.status}`);
    }

    const data = await response.json();
    console.log(`[Performance API] CarQuery Response:`, data);

    if (data.status === 'error') {
      throw new Error(data.message || 'Unknown CarQuery error');
    }

    // Extract specs from CarQuery response
    const specs = {
      horsepower: data.model_engine_power_ps ? Math.round(data.model_engine_power_ps * 0.9863) : undefined,
      torque: data.model_engine_torque_nm ? Math.round(data.model_engine_torque_nm * 0.7376) : undefined,
      curbWeight: data.model_weight_kg ? Math.round(data.model_weight_kg * 2.20462) : undefined,
      engine: data.model_engine_cc && data.model_engine_type 
        ? `${(data.model_engine_cc / 1000).toFixed(1)}L ${data.model_engine_type}`
        : undefined,
      source: 'carquery',
      fetchedAt: new Date().toISOString(),
    };

    console.log(`[Performance API] Extracted Specs:`, specs);
    return specs;
  } catch (error) {
    console.error(`[Performance API] CarQuery fetch failed:`, error);
    return null;
  }
}

// Comprehensive baseline specs for many vehicles
export const BASELINE_SPECS: Record<string, any> = {
  // Infiniti
  "2012-infiniti-g37": { horsepower: 328, torque: 269, engine: "3.7L V6", curbWeight: 3760, zero60Time: 5.3, powerToWeightRatio: 0.0872 },
  "2013-infiniti-g37": { horsepower: 328, torque: 269, engine: "3.7L V6", curbWeight: 3760, zero60Time: 5.3, powerToWeightRatio: 0.0872 },
  "2014-infiniti-q50": { horsepower: 328, torque: 269, engine: "3.7L V6", curbWeight: 3765, zero60Time: 5.2, powerToWeightRatio: 0.0871 },
  "2015-infiniti-q50": { horsepower: 328, torque: 269, engine: "3.7L V6", curbWeight: 3765, zero60Time: 5.2, powerToWeightRatio: 0.0871 },
  
  // Acura
  "2023-acura-rdx": { horsepower: 272, torque: 280, engine: "2.0L Turbo I4", curbWeight: 4023, zero60Time: 6.2, powerToWeightRatio: 0.0676 },
  "2024-acura-rdx": { horsepower: 272, torque: 280, engine: "2.0L Turbo I4", curbWeight: 4023, zero60Time: 6.2, powerToWeightRatio: 0.0676 },
  "2025-acura-rdx": { horsepower: 272, torque: 280, engine: "2.0L Turbo I4", curbWeight: 4023, zero60Time: 6.2, powerToWeightRatio: 0.0676 },
  "2023-acura-tlx": { horsepower: 272, torque: 280, engine: "2.0L Turbo I4", curbWeight: 3682, zero60Time: 5.9, powerToWeightRatio: 0.0739 },
  "2024-acura-tlx": { horsepower: 272, torque: 280, engine: "2.0L Turbo I4", curbWeight: 3682, zero60Time: 5.9, powerToWeightRatio: 0.0739 },
  "2023-acura-integra": { horsepower: 200, torque: 192, engine: "1.5L Turbo I4", curbWeight: 3073, zero60Time: 6.8, powerToWeightRatio: 0.0651 },
  "2024-acura-integra": { horsepower: 200, torque: 192, engine: "1.5L Turbo I4", curbWeight: 3073, zero60Time: 6.8, powerToWeightRatio: 0.0651 },
  
  // Honda
  "2020-honda-accord": { horsepower: 192, torque: 192, engine: "1.5L Turbo I4", curbWeight: 3131, zero60Time: 7.2, powerToWeightRatio: 0.0613 },
  "2021-honda-accord": { horsepower: 192, torque: 192, engine: "1.5L Turbo I4", curbWeight: 3131, zero60Time: 7.2, powerToWeightRatio: 0.0613 },
  "2022-honda-accord": { horsepower: 192, torque: 192, engine: "1.5L Turbo I4", curbWeight: 3131, zero60Time: 7.2, powerToWeightRatio: 0.0613 },
  "2023-honda-accord": { horsepower: 192, torque: 192, engine: "1.5L Turbo I4", curbWeight: 3131, zero60Time: 7.2, powerToWeightRatio: 0.0613 },
  "2024-honda-accord": { horsepower: 192, torque: 192, engine: "1.5L Turbo I4", curbWeight: 3131, zero60Time: 7.2, powerToWeightRatio: 0.0613 },
  "2020-honda-civic": { horsepower: 158, torque: 138, engine: "2.0L I4", curbWeight: 2877, zero60Time: 8.2, powerToWeightRatio: 0.0549 },
  "2021-honda-civic": { horsepower: 158, torque: 138, engine: "2.0L I4", curbWeight: 2877, zero60Time: 8.2, powerToWeightRatio: 0.0549 },
  "2022-honda-civic": { horsepower: 180, torque: 177, engine: "1.5L Turbo I4", curbWeight: 2877, zero60Time: 7.3, powerToWeightRatio: 0.0626 },
  "2023-honda-civic": { horsepower: 180, torque: 177, engine: "1.5L Turbo I4", curbWeight: 2877, zero60Time: 7.3, powerToWeightRatio: 0.0626 },
  "2024-honda-civic": { horsepower: 180, torque: 177, engine: "1.5L Turbo I4", curbWeight: 2877, zero60Time: 7.3, powerToWeightRatio: 0.0626 },
  "2020-honda-cr-v": { horsepower: 190, torque: 179, engine: "1.5L Turbo I4", curbWeight: 3337, zero60Time: 7.5, powerToWeightRatio: 0.0569 },
  "2021-honda-cr-v": { horsepower: 190, torque: 179, engine: "1.5L Turbo I4", curbWeight: 3337, zero60Time: 7.5, powerToWeightRatio: 0.0569 },
  "2022-honda-cr-v": { horsepower: 190, torque: 179, engine: "1.5L Turbo I4", curbWeight: 3337, zero60Time: 7.5, powerToWeightRatio: 0.0569 },
  "2023-honda-cr-v": { horsepower: 190, torque: 179, engine: "1.5L Turbo I4", curbWeight: 3455, zero60Time: 7.6, powerToWeightRatio: 0.0550 },
  "2024-honda-cr-v": { horsepower: 190, torque: 179, engine: "1.5L Turbo I4", curbWeight: 3455, zero60Time: 7.6, powerToWeightRatio: 0.0550 },
  
  // Toyota
  "2020-toyota-camry": { horsepower: 203, torque: 184, engine: "2.5L I4", curbWeight: 3310, zero60Time: 7.6, powerToWeightRatio: 0.0613 },
  "2021-toyota-camry": { horsepower: 203, torque: 184, engine: "2.5L I4", curbWeight: 3310, zero60Time: 7.6, powerToWeightRatio: 0.0613 },
  "2022-toyota-camry": { horsepower: 203, torque: 184, engine: "2.5L I4", curbWeight: 3310, zero60Time: 7.6, powerToWeightRatio: 0.0613 },
  "2023-toyota-camry": { horsepower: 203, torque: 184, engine: "2.5L I4", curbWeight: 3310, zero60Time: 7.6, powerToWeightRatio: 0.0613 },
  "2024-toyota-camry": { horsepower: 203, torque: 184, engine: "2.5L I4", curbWeight: 3310, zero60Time: 7.6, powerToWeightRatio: 0.0613 },
  "2020-toyota-corolla": { horsepower: 169, torque: 151, engine: "2.0L I4", curbWeight: 2910, zero60Time: 8.5, powerToWeightRatio: 0.0581 },
  "2021-toyota-corolla": { horsepower: 169, torque: 151, engine: "2.0L I4", curbWeight: 2910, zero60Time: 8.5, powerToWeightRatio: 0.0581 },
  "2022-toyota-corolla": { horsepower: 169, torque: 151, engine: "2.0L I4", curbWeight: 2910, zero60Time: 8.5, powerToWeightRatio: 0.0581 },
  "2023-toyota-corolla": { horsepower: 169, torque: 151, engine: "2.0L I4", curbWeight: 2955, zero60Time: 8.6, powerToWeightRatio: 0.0572 },
  "2024-toyota-corolla": { horsepower: 169, torque: 151, engine: "2.0L I4", curbWeight: 2955, zero60Time: 8.6, powerToWeightRatio: 0.0572 },
  "2020-toyota-rav4": { horsepower: 203, torque: 184, engine: "2.5L I4", curbWeight: 3370, zero60Time: 8.0, powerToWeightRatio: 0.0602 },
  "2021-toyota-rav4": { horsepower: 203, torque: 184, engine: "2.5L I4", curbWeight: 3370, zero60Time: 8.0, powerToWeightRatio: 0.0602 },
  "2022-toyota-rav4": { horsepower: 203, torque: 184, engine: "2.5L I4", curbWeight: 3370, zero60Time: 8.0, powerToWeightRatio: 0.0602 },
  "2023-toyota-rav4": { horsepower: 203, torque: 184, engine: "2.5L I4", curbWeight: 3450, zero60Time: 8.1, powerToWeightRatio: 0.0588 },
  "2024-toyota-rav4": { horsepower: 203, torque: 184, engine: "2.5L I4", curbWeight: 3450, zero60Time: 8.1, powerToWeightRatio: 0.0588 },
  "2020-toyota-highlander": { horsepower: 295, torque: 263, engine: "3.5L V6", curbWeight: 4260, zero60Time: 7.3, powerToWeightRatio: 0.0693 },
  "2021-toyota-highlander": { horsepower: 295, torque: 263, engine: "3.5L V6", curbWeight: 4260, zero60Time: 7.3, powerToWeightRatio: 0.0693 },
  "2022-toyota-highlander": { horsepower: 295, torque: 263, engine: "3.5L V6", curbWeight: 4260, zero60Time: 7.3, powerToWeightRatio: 0.0693 },
  "2023-toyota-highlander": { horsepower: 265, torque: 309, engine: "2.4L Turbo I4", curbWeight: 4250, zero60Time: 6.6, powerToWeightRatio: 0.0624 },
  "2024-toyota-highlander": { horsepower: 265, torque: 309, engine: "2.4L Turbo I4", curbWeight: 4250, zero60Time: 6.6, powerToWeightRatio: 0.0624 },
  "2020-toyota-tacoma": { horsepower: 278, torque: 265, engine: "3.5L V6", curbWeight: 4425, zero60Time: 7.0, powerToWeightRatio: 0.0628 },
  "2021-toyota-tacoma": { horsepower: 278, torque: 265, engine: "3.5L V6", curbWeight: 4425, zero60Time: 7.0, powerToWeightRatio: 0.0628 },
  "2022-toyota-tacoma": { horsepower: 278, torque: 265, engine: "3.5L V6", curbWeight: 4425, zero60Time: 7.0, powerToWeightRatio: 0.0628 },
  "2023-toyota-tacoma": { horsepower: 278, torque: 265, engine: "3.5L V6", curbWeight: 4425, zero60Time: 7.0, powerToWeightRatio: 0.0628 },
  "2024-toyota-tacoma": { horsepower: 278, torque: 317, engine: "2.4L Turbo I4", curbWeight: 4500, zero60Time: 6.4, powerToWeightRatio: 0.0618 },
  
  // Ford
  "2020-ford-f-150": { horsepower: 290, torque: 265, engine: "2.7L Turbo V6", curbWeight: 4705, zero60Time: 6.3, powerToWeightRatio: 0.0616 },
  "2021-ford-f-150": { horsepower: 400, torque: 410, engine: "3.5L Turbo V6", curbWeight: 4705, zero60Time: 5.3, powerToWeightRatio: 0.0850 },
  "2022-ford-f-150": { horsepower: 400, torque: 410, engine: "3.5L Turbo V6", curbWeight: 4705, zero60Time: 5.3, powerToWeightRatio: 0.0850 },
  "2023-ford-f-150": { horsepower: 400, torque: 410, engine: "3.5L Turbo V6", curbWeight: 4705, zero60Time: 5.3, powerToWeightRatio: 0.0850 },
  "2024-ford-f-150": { horsepower: 400, torque: 410, engine: "3.5L Turbo V6", curbWeight: 4705, zero60Time: 5.3, powerToWeightRatio: 0.0850 },
  "2020-ford-mustang": { horsepower: 310, torque: 350, engine: "2.3L Turbo I4", curbWeight: 3532, zero60Time: 5.1, powerToWeightRatio: 0.0878 },
  "2021-ford-mustang": { horsepower: 310, torque: 350, engine: "2.3L Turbo I4", curbWeight: 3532, zero60Time: 5.1, powerToWeightRatio: 0.0878 },
  "2022-ford-mustang": { horsepower: 310, torque: 350, engine: "2.3L Turbo I4", curbWeight: 3532, zero60Time: 5.1, powerToWeightRatio: 0.0878 },
  "2023-ford-mustang": { horsepower: 310, torque: 350, engine: "2.3L Turbo I4", curbWeight: 3532, zero60Time: 5.1, powerToWeightRatio: 0.0878 },
  "2024-ford-mustang": { horsepower: 315, torque: 350, engine: "2.3L Turbo I4", curbWeight: 3650, zero60Time: 5.0, powerToWeightRatio: 0.0863 },
  "2020-ford-explorer": { horsepower: 300, torque: 310, engine: "2.3L Turbo I4", curbWeight: 4345, zero60Time: 5.9, powerToWeightRatio: 0.0691 },
  "2021-ford-explorer": { horsepower: 300, torque: 310, engine: "2.3L Turbo I4", curbWeight: 4345, zero60Time: 5.9, powerToWeightRatio: 0.0691 },
  "2022-ford-explorer": { horsepower: 300, torque: 310, engine: "2.3L Turbo I4", curbWeight: 4345, zero60Time: 5.9, powerToWeightRatio: 0.0691 },
  "2023-ford-explorer": { horsepower: 300, torque: 310, engine: "2.3L Turbo I4", curbWeight: 4345, zero60Time: 5.9, powerToWeightRatio: 0.0691 },
  "2024-ford-explorer": { horsepower: 300, torque: 310, engine: "2.3L Turbo I4", curbWeight: 4345, zero60Time: 5.9, powerToWeightRatio: 0.0691 },
  "2020-ford-escape": { horsepower: 181, torque: 190, engine: "1.5L Turbo I4", curbWeight: 3298, zero60Time: 8.0, powerToWeightRatio: 0.0549 },
  "2021-ford-escape": { horsepower: 181, torque: 190, engine: "1.5L Turbo I4", curbWeight: 3298, zero60Time: 8.0, powerToWeightRatio: 0.0549 },
  "2022-ford-escape": { horsepower: 181, torque: 190, engine: "1.5L Turbo I4", curbWeight: 3298, zero60Time: 8.0, powerToWeightRatio: 0.0549 },
  "2023-ford-escape": { horsepower: 181, torque: 190, engine: "1.5L Turbo I4", curbWeight: 3360, zero60Time: 8.1, powerToWeightRatio: 0.0539 },
  "2024-ford-escape": { horsepower: 181, torque: 190, engine: "1.5L Turbo I4", curbWeight: 3360, zero60Time: 8.1, powerToWeightRatio: 0.0539 },
  
  // Chevrolet
  "2020-chevrolet-silverado": { horsepower: 355, torque: 383, engine: "5.3L V8", curbWeight: 4735, zero60Time: 6.5, powerToWeightRatio: 0.0750 },
  "2021-chevrolet-silverado": { horsepower: 355, torque: 383, engine: "5.3L V8", curbWeight: 4735, zero60Time: 6.5, powerToWeightRatio: 0.0750 },
  "2022-chevrolet-silverado": { horsepower: 355, torque: 383, engine: "5.3L V8", curbWeight: 4735, zero60Time: 6.5, powerToWeightRatio: 0.0750 },
  "2023-chevrolet-silverado": { horsepower: 355, torque: 383, engine: "5.3L V8", curbWeight: 4735, zero60Time: 6.5, powerToWeightRatio: 0.0750 },
  "2024-chevrolet-silverado": { horsepower: 355, torque: 383, engine: "5.3L V8", curbWeight: 4735, zero60Time: 6.5, powerToWeightRatio: 0.0750 },
  "2020-chevrolet-camaro": { horsepower: 275, torque: 295, engine: "2.0L Turbo I4", curbWeight: 3354, zero60Time: 5.4, powerToWeightRatio: 0.0820 },
  "2021-chevrolet-camaro": { horsepower: 275, torque: 295, engine: "2.0L Turbo I4", curbWeight: 3354, zero60Time: 5.4, powerToWeightRatio: 0.0820 },
  "2022-chevrolet-camaro": { horsepower: 275, torque: 295, engine: "2.0L Turbo I4", curbWeight: 3354, zero60Time: 5.4, powerToWeightRatio: 0.0820 },
  "2023-chevrolet-camaro": { horsepower: 275, torque: 295, engine: "2.0L Turbo I4", curbWeight: 3354, zero60Time: 5.4, powerToWeightRatio: 0.0820 },
  "2024-chevrolet-camaro": { horsepower: 275, torque: 295, engine: "2.0L Turbo I4", curbWeight: 3354, zero60Time: 5.4, powerToWeightRatio: 0.0820 },
  "2020-chevrolet-equinox": { horsepower: 170, torque: 203, engine: "1.5L Turbo I4", curbWeight: 3274, zero60Time: 8.4, powerToWeightRatio: 0.0519 },
  "2021-chevrolet-equinox": { horsepower: 170, torque: 203, engine: "1.5L Turbo I4", curbWeight: 3274, zero60Time: 8.4, powerToWeightRatio: 0.0519 },
  "2022-chevrolet-equinox": { horsepower: 170, torque: 203, engine: "1.5L Turbo I4", curbWeight: 3274, zero60Time: 8.4, powerToWeightRatio: 0.0519 },
  "2023-chevrolet-equinox": { horsepower: 175, torque: 203, engine: "1.5L Turbo I4", curbWeight: 3274, zero60Time: 8.3, powerToWeightRatio: 0.0535 },
  "2024-chevrolet-equinox": { horsepower: 175, torque: 203, engine: "1.5L Turbo I4", curbWeight: 3274, zero60Time: 8.3, powerToWeightRatio: 0.0535 },
  
  // BMW
  "2020-bmw-3-series": { horsepower: 255, torque: 295, engine: "2.0L Turbo I4", curbWeight: 3582, zero60Time: 5.3, powerToWeightRatio: 0.0712 },
  "2021-bmw-3-series": { horsepower: 255, torque: 295, engine: "2.0L Turbo I4", curbWeight: 3582, zero60Time: 5.3, powerToWeightRatio: 0.0712 },
  "2022-bmw-3-series": { horsepower: 255, torque: 295, engine: "2.0L Turbo I4", curbWeight: 3582, zero60Time: 5.3, powerToWeightRatio: 0.0712 },
  "2023-bmw-3-series": { horsepower: 255, torque: 295, engine: "2.0L Turbo I4", curbWeight: 3627, zero60Time: 5.4, powerToWeightRatio: 0.0703 },
  "2024-bmw-3-series": { horsepower: 255, torque: 295, engine: "2.0L Turbo I4", curbWeight: 3627, zero60Time: 5.4, powerToWeightRatio: 0.0703 },
  "2020-bmw-x3": { horsepower: 248, torque: 258, engine: "2.0L Turbo I4", curbWeight: 4112, zero60Time: 6.0, powerToWeightRatio: 0.0603 },
  "2021-bmw-x3": { horsepower: 248, torque: 258, engine: "2.0L Turbo I4", curbWeight: 4112, zero60Time: 6.0, powerToWeightRatio: 0.0603 },
  "2022-bmw-x3": { horsepower: 248, torque: 258, engine: "2.0L Turbo I4", curbWeight: 4112, zero60Time: 6.0, powerToWeightRatio: 0.0603 },
  "2023-bmw-x3": { horsepower: 248, torque: 258, engine: "2.0L Turbo I4", curbWeight: 4145, zero60Time: 6.1, powerToWeightRatio: 0.0598 },
  "2024-bmw-x3": { horsepower: 248, torque: 258, engine: "2.0L Turbo I4", curbWeight: 4145, zero60Time: 6.1, powerToWeightRatio: 0.0598 },
  "2020-bmw-x5": { horsepower: 335, torque: 330, engine: "3.0L Turbo I6", curbWeight: 4813, zero60Time: 5.3, powerToWeightRatio: 0.0696 },
  "2021-bmw-x5": { horsepower: 335, torque: 330, engine: "3.0L Turbo I6", curbWeight: 4813, zero60Time: 5.3, powerToWeightRatio: 0.0696 },
  "2022-bmw-x5": { horsepower: 335, torque: 330, engine: "3.0L Turbo I6", curbWeight: 4813, zero60Time: 5.3, powerToWeightRatio: 0.0696 },
  "2023-bmw-x5": { horsepower: 335, torque: 330, engine: "3.0L Turbo I6", curbWeight: 4850, zero60Time: 5.4, powerToWeightRatio: 0.0691 },
  "2024-bmw-x5": { horsepower: 335, torque: 330, engine: "3.0L Turbo I6", curbWeight: 4850, zero60Time: 5.4, powerToWeightRatio: 0.0691 },
  
  // Mercedes-Benz
  "2020-mercedes-benz-c-class": { horsepower: 255, torque: 273, engine: "2.0L Turbo I4", curbWeight: 3583, zero60Time: 5.7, powerToWeightRatio: 0.0712 },
  "2021-mercedes-benz-c-class": { horsepower: 255, torque: 273, engine: "2.0L Turbo I4", curbWeight: 3583, zero60Time: 5.7, powerToWeightRatio: 0.0712 },
  "2022-mercedes-benz-c-class": { horsepower: 255, torque: 295, engine: "2.0L Turbo I4", curbWeight: 3726, zero60Time: 5.9, powerToWeightRatio: 0.0684 },
  "2023-mercedes-benz-c-class": { horsepower: 255, torque: 295, engine: "2.0L Turbo I4", curbWeight: 3726, zero60Time: 5.9, powerToWeightRatio: 0.0684 },
  "2024-mercedes-benz-c-class": { horsepower: 255, torque: 295, engine: "2.0L Turbo I4", curbWeight: 3726, zero60Time: 5.9, powerToWeightRatio: 0.0684 },
  "2020-mercedes-benz-e-class": { horsepower: 255, torque: 273, engine: "2.0L Turbo I4", curbWeight: 3902, zero60Time: 6.1, powerToWeightRatio: 0.0653 },
  "2021-mercedes-benz-e-class": { horsepower: 255, torque: 273, engine: "2.0L Turbo I4", curbWeight: 3902, zero60Time: 6.1, powerToWeightRatio: 0.0653 },
  "2022-mercedes-benz-e-class": { horsepower: 255, torque: 273, engine: "2.0L Turbo I4", curbWeight: 3902, zero60Time: 6.1, powerToWeightRatio: 0.0653 },
  "2023-mercedes-benz-e-class": { horsepower: 255, torque: 295, engine: "2.0L Turbo I4", curbWeight: 3990, zero60Time: 6.2, powerToWeightRatio: 0.0639 },
  "2024-mercedes-benz-e-class": { horsepower: 255, torque: 295, engine: "2.0L Turbo I4", curbWeight: 3990, zero60Time: 6.2, powerToWeightRatio: 0.0639 },
  "2020-mercedes-benz-gle": { horsepower: 255, torque: 273, engine: "2.0L Turbo I4", curbWeight: 4960, zero60Time: 7.0, powerToWeightRatio: 0.0514 },
  "2021-mercedes-benz-gle": { horsepower: 255, torque: 273, engine: "2.0L Turbo I4", curbWeight: 4960, zero60Time: 7.0, powerToWeightRatio: 0.0514 },
  "2022-mercedes-benz-gle": { horsepower: 255, torque: 273, engine: "2.0L Turbo I4", curbWeight: 4960, zero60Time: 7.0, powerToWeightRatio: 0.0514 },
  "2023-mercedes-benz-gle": { horsepower: 255, torque: 273, engine: "2.0L Turbo I4", curbWeight: 5005, zero60Time: 7.1, powerToWeightRatio: 0.0509 },
  "2024-mercedes-benz-gle": { horsepower: 255, torque: 273, engine: "2.0L Turbo I4", curbWeight: 5005, zero60Time: 7.1, powerToWeightRatio: 0.0509 },
  
  // Audi
  "2020-audi-a4": { horsepower: 248, torque: 273, engine: "2.0L Turbo I4", curbWeight: 3627, zero60Time: 5.6, powerToWeightRatio: 0.0684 },
  "2021-audi-a4": { horsepower: 248, torque: 273, engine: "2.0L Turbo I4", curbWeight: 3627, zero60Time: 5.6, powerToWeightRatio: 0.0684 },
  "2022-audi-a4": { horsepower: 248, torque: 273, engine: "2.0L Turbo I4", curbWeight: 3627, zero60Time: 5.6, powerToWeightRatio: 0.0684 },
  "2023-audi-a4": { horsepower: 248, torque: 273, engine: "2.0L Turbo I4", curbWeight: 3660, zero60Time: 5.7, powerToWeightRatio: 0.0678 },
  "2024-audi-a4": { horsepower: 248, torque: 273, engine: "2.0L Turbo I4", curbWeight: 3660, zero60Time: 5.7, powerToWeightRatio: 0.0678 },
  "2020-audi-q5": { horsepower: 248, torque: 273, engine: "2.0L Turbo I4", curbWeight: 4045, zero60Time: 5.9, powerToWeightRatio: 0.0613 },
  "2021-audi-q5": { horsepower: 261, torque: 273, engine: "2.0L Turbo I4", curbWeight: 4045, zero60Time: 5.7, powerToWeightRatio: 0.0645 },
  "2022-audi-q5": { horsepower: 261, torque: 273, engine: "2.0L Turbo I4", curbWeight: 4045, zero60Time: 5.7, powerToWeightRatio: 0.0645 },
  "2023-audi-q5": { horsepower: 261, torque: 273, engine: "2.0L Turbo I4", curbWeight: 4080, zero60Time: 5.8, powerToWeightRatio: 0.0640 },
  "2024-audi-q5": { horsepower: 261, torque: 273, engine: "2.0L Turbo I4", curbWeight: 4080, zero60Time: 5.8, powerToWeightRatio: 0.0640 },
  "2020-audi-q7": { horsepower: 335, torque: 369, engine: "3.0L Turbo V6", curbWeight: 4938, zero60Time: 5.5, powerToWeightRatio: 0.0679 },
  "2021-audi-q7": { horsepower: 335, torque: 369, engine: "3.0L Turbo V6", curbWeight: 4938, zero60Time: 5.5, powerToWeightRatio: 0.0679 },
  "2022-audi-q7": { horsepower: 335, torque: 369, engine: "3.0L Turbo V6", curbWeight: 4938, zero60Time: 5.5, powerToWeightRatio: 0.0679 },
  "2023-audi-q7": { horsepower: 335, torque: 369, engine: "3.0L Turbo V6", curbWeight: 4970, zero60Time: 5.6, powerToWeightRatio: 0.0674 },
  "2024-audi-q7": { horsepower: 335, torque: 369, engine: "3.0L Turbo V6", curbWeight: 4970, zero60Time: 5.6, powerToWeightRatio: 0.0674 },
  
  // Lexus
  "2020-lexus-es": { horsepower: 302, torque: 267, engine: "3.5L V6", curbWeight: 3704, zero60Time: 6.6, powerToWeightRatio: 0.0815 },
  "2021-lexus-es": { horsepower: 302, torque: 267, engine: "3.5L V6", curbWeight: 3704, zero60Time: 6.6, powerToWeightRatio: 0.0815 },
  "2022-lexus-es": { horsepower: 302, torque: 267, engine: "3.5L V6", curbWeight: 3704, zero60Time: 6.6, powerToWeightRatio: 0.0815 },
  "2023-lexus-es": { horsepower: 302, torque: 267, engine: "3.5L V6", curbWeight: 3750, zero60Time: 6.7, powerToWeightRatio: 0.0805 },
  "2024-lexus-es": { horsepower: 302, torque: 267, engine: "3.5L V6", curbWeight: 3750, zero60Time: 6.7, powerToWeightRatio: 0.0805 },
  "2020-lexus-rx": { horsepower: 295, torque: 267, engine: "3.5L V6", curbWeight: 4222, zero60Time: 7.7, powerToWeightRatio: 0.0699 },
  "2021-lexus-rx": { horsepower: 295, torque: 267, engine: "3.5L V6", curbWeight: 4222, zero60Time: 7.7, powerToWeightRatio: 0.0699 },
  "2022-lexus-rx": { horsepower: 295, torque: 267, engine: "3.5L V6", curbWeight: 4222, zero60Time: 7.7, powerToWeightRatio: 0.0699 },
  "2023-lexus-rx": { horsepower: 275, torque: 317, engine: "2.4L Turbo I4", curbWeight: 4222, zero60Time: 6.2, powerToWeightRatio: 0.0652 },
  "2024-lexus-rx": { horsepower: 275, torque: 317, engine: "2.4L Turbo I4", curbWeight: 4222, zero60Time: 6.2, powerToWeightRatio: 0.0652 },
  "2020-lexus-nx": { horsepower: 235, torque: 258, engine: "2.0L Turbo I4", curbWeight: 4020, zero60Time: 7.2, powerToWeightRatio: 0.0585 },
  "2021-lexus-nx": { horsepower: 235, torque: 258, engine: "2.0L Turbo I4", curbWeight: 4020, zero60Time: 7.2, powerToWeightRatio: 0.0585 },
  "2022-lexus-nx": { horsepower: 275, torque: 317, engine: "2.4L Turbo I4", curbWeight: 4020, zero60Time: 6.4, powerToWeightRatio: 0.0684 },
  "2023-lexus-nx": { horsepower: 275, torque: 317, engine: "2.4L Turbo I4", curbWeight: 4050, zero60Time: 6.5, powerToWeightRatio: 0.0679 },
  "2024-lexus-nx": { horsepower: 275, torque: 317, engine: "2.4L Turbo I4", curbWeight: 4050, zero60Time: 6.5, powerToWeightRatio: 0.0679 },
  
  // Nissan
  "2020-nissan-altima": { horsepower: 188, torque: 180, engine: "2.5L I4", curbWeight: 3212, zero60Time: 7.7, powerToWeightRatio: 0.0585 },
  "2021-nissan-altima": { horsepower: 188, torque: 180, engine: "2.5L I4", curbWeight: 3212, zero60Time: 7.7, powerToWeightRatio: 0.0585 },
  "2022-nissan-altima": { horsepower: 188, torque: 180, engine: "2.5L I4", curbWeight: 3212, zero60Time: 7.7, powerToWeightRatio: 0.0585 },
  "2023-nissan-altima": { horsepower: 188, torque: 180, engine: "2.5L I4", curbWeight: 3244, zero60Time: 7.8, powerToWeightRatio: 0.0580 },
  "2024-nissan-altima": { horsepower: 188, torque: 180, engine: "2.5L I4", curbWeight: 3244, zero60Time: 7.8, powerToWeightRatio: 0.0580 },
  "2020-nissan-rogue": { horsepower: 170, torque: 175, engine: "2.5L I4", curbWeight: 3538, zero60Time: 9.1, powerToWeightRatio: 0.0480 },
  "2021-nissan-rogue": { horsepower: 181, torque: 181, engine: "2.5L I4", curbWeight: 3538, zero60Time: 8.2, powerToWeightRatio: 0.0512 },
  "2022-nissan-rogue": { horsepower: 181, torque: 181, engine: "2.5L I4", curbWeight: 3538, zero60Time: 8.2, powerToWeightRatio: 0.0512 },
  "2023-nissan-rogue": { horsepower: 201, torque: 225, engine: "1.5L Turbo I3", curbWeight: 3600, zero60Time: 7.5, powerToWeightRatio: 0.0558 },
  "2024-nissan-rogue": { horsepower: 201, torque: 225, engine: "1.5L Turbo I3", curbWeight: 3600, zero60Time: 7.5, powerToWeightRatio: 0.0558 },
  
  // Hyundai
  "2020-hyundai-sonata": { horsepower: 191, torque: 181, engine: "2.5L I4", curbWeight: 3120, zero60Time: 7.3, powerToWeightRatio: 0.0612 },
  "2021-hyundai-sonata": { horsepower: 191, torque: 181, engine: "2.5L I4", curbWeight: 3120, zero60Time: 7.3, powerToWeightRatio: 0.0612 },
  "2022-hyundai-sonata": { horsepower: 191, torque: 181, engine: "2.5L I4", curbWeight: 3120, zero60Time: 7.3, powerToWeightRatio: 0.0612 },
  "2023-hyundai-sonata": { horsepower: 191, torque: 181, engine: "2.5L I4", curbWeight: 3150, zero60Time: 7.4, powerToWeightRatio: 0.0606 },
  "2024-hyundai-sonata": { horsepower: 191, torque: 181, engine: "2.5L I4", curbWeight: 3150, zero60Time: 7.4, powerToWeightRatio: 0.0606 },
  "2020-hyundai-tucson": { horsepower: 181, torque: 175, engine: "2.4L I4", curbWeight: 3492, zero60Time: 8.4, powerToWeightRatio: 0.0518 },
  "2021-hyundai-tucson": { horsepower: 181, torque: 175, engine: "2.4L I4", curbWeight: 3492, zero60Time: 8.4, powerToWeightRatio: 0.0518 },
  "2022-hyundai-tucson": { horsepower: 187, torque: 178, engine: "2.5L I4", curbWeight: 3492, zero60Time: 8.1, powerToWeightRatio: 0.0536 },
  "2023-hyundai-tucson": { horsepower: 187, torque: 178, engine: "2.5L I4", curbWeight: 3525, zero60Time: 8.2, powerToWeightRatio: 0.0531 },
  "2024-hyundai-tucson": { horsepower: 187, torque: 178, engine: "2.5L I4", curbWeight: 3525, zero60Time: 8.2, powerToWeightRatio: 0.0531 },
  
  // Kia
  "2020-kia-optima": { horsepower: 178, torque: 178, engine: "2.4L I4", curbWeight: 3230, zero60Time: 7.8, powerToWeightRatio: 0.0551 },
  "2021-kia-k5": { horsepower: 180, torque: 195, engine: "1.6L Turbo I4", curbWeight: 3230, zero60Time: 7.4, powerToWeightRatio: 0.0557 },
  "2022-kia-k5": { horsepower: 180, torque: 195, engine: "1.6L Turbo I4", curbWeight: 3230, zero60Time: 7.4, powerToWeightRatio: 0.0557 },
  "2023-kia-k5": { horsepower: 180, torque: 195, engine: "1.6L Turbo I4", curbWeight: 3265, zero60Time: 7.5, powerToWeightRatio: 0.0551 },
  "2024-kia-k5": { horsepower: 180, torque: 195, engine: "1.6L Turbo I4", curbWeight: 3265, zero60Time: 7.5, powerToWeightRatio: 0.0551 },
  "2020-kia-telluride": { horsepower: 291, torque: 262, engine: "3.8L V6", curbWeight: 4112, zero60Time: 7.2, powerToWeightRatio: 0.0708 },
  "2021-kia-telluride": { horsepower: 291, torque: 262, engine: "3.8L V6", curbWeight: 4112, zero60Time: 7.2, powerToWeightRatio: 0.0708 },
  "2022-kia-telluride": { horsepower: 291, torque: 262, engine: "3.8L V6", curbWeight: 4112, zero60Time: 7.2, powerToWeightRatio: 0.0708 },
  "2023-kia-telluride": { horsepower: 291, torque: 262, engine: "3.8L V6", curbWeight: 4145, zero60Time: 7.3, powerToWeightRatio: 0.0702 },
  "2024-kia-telluride": { horsepower: 291, torque: 262, engine: "3.8L V6", curbWeight: 4145, zero60Time: 7.3, powerToWeightRatio: 0.0702 },
  "2020-kia-sportage": { horsepower: 181, torque: 175, engine: "2.4L I4", curbWeight: 3492, zero60Time: 8.4, powerToWeightRatio: 0.0518 },
  "2021-kia-sportage": { horsepower: 181, torque: 175, engine: "2.4L I4", curbWeight: 3492, zero60Time: 8.4, powerToWeightRatio: 0.0518 },
  "2022-kia-sportage": { horsepower: 181, torque: 175, engine: "2.4L I4", curbWeight: 3492, zero60Time: 8.4, powerToWeightRatio: 0.0518 },
  "2023-kia-sportage": { horsepower: 187, torque: 178, engine: "2.5L I4", curbWeight: 3525, zero60Time: 8.2, powerToWeightRatio: 0.0531 },
  "2024-kia-sportage": { horsepower: 187, torque: 178, engine: "2.5L I4", curbWeight: 3525, zero60Time: 8.2, powerToWeightRatio: 0.0531 },
  
  // Subaru
  "2020-subaru-outback": { horsepower: 182, torque: 176, engine: "2.5L I4", curbWeight: 3765, zero60Time: 8.7, powerToWeightRatio: 0.0483 },
  "2021-subaru-outback": { horsepower: 182, torque: 176, engine: "2.5L I4", curbWeight: 3765, zero60Time: 8.7, powerToWeightRatio: 0.0483 },
  "2022-subaru-outback": { horsepower: 182, torque: 176, engine: "2.5L I4", curbWeight: 3765, zero60Time: 8.7, powerToWeightRatio: 0.0483 },
  "2023-subaru-outback": { horsepower: 182, torque: 176, engine: "2.5L I4", curbWeight: 3800, zero60Time: 8.8, powerToWeightRatio: 0.0479 },
  "2024-subaru-outback": { horsepower: 182, torque: 176, engine: "2.5L I4", curbWeight: 3800, zero60Time: 8.8, powerToWeightRatio: 0.0479 },
  "2020-subaru-forester": { horsepower: 182, torque: 176, engine: "2.5L I4", curbWeight: 3449, zero60Time: 8.5, powerToWeightRatio: 0.0528 },
  "2021-subaru-forester": { horsepower: 182, torque: 176, engine: "2.5L I4", curbWeight: 3449, zero60Time: 8.5, powerToWeightRatio: 0.0528 },
  "2022-subaru-forester": { horsepower: 182, torque: 176, engine: "2.5L I4", curbWeight: 3449, zero60Time: 8.5, powerToWeightRatio: 0.0528 },
  "2023-subaru-forester": { horsepower: 182, torque: 176, engine: "2.5L I4", curbWeight: 3480, zero60Time: 8.6, powerToWeightRatio: 0.0523 },
  "2024-subaru-forester": { horsepower: 182, torque: 176, engine: "2.5L I4", curbWeight: 3480, zero60Time: 8.6, powerToWeightRatio: 0.0523 },
  "2020-subaru-crosstrek": { horsepower: 152, torque: 145, engine: "2.0L I4", curbWeight: 3119, zero60Time: 9.3, powerToWeightRatio: 0.0487 },
  "2021-subaru-crosstrek": { horsepower: 152, torque: 145, engine: "2.0L I4", curbWeight: 3119, zero60Time: 9.3, powerToWeightRatio: 0.0487 },
  "2022-subaru-crosstrek": { horsepower: 152, torque: 145, engine: "2.0L I4", curbWeight: 3119, zero60Time: 9.3, powerToWeightRatio: 0.0487 },
  "2023-subaru-crosstrek": { horsepower: 182, torque: 178, engine: "2.5L I4", curbWeight: 3200, zero60Time: 8.0, powerToWeightRatio: 0.0569 },
  "2024-subaru-crosstrek": { horsepower: 182, torque: 178, engine: "2.5L I4", curbWeight: 3200, zero60Time: 8.0, powerToWeightRatio: 0.0569 },
  
  // Mazda
  "2020-mazda-mazda3": { horsepower: 186, torque: 186, engine: "2.5L I4", curbWeight: 2954, zero60Time: 7.4, powerToWeightRatio: 0.0630 },
  "2021-mazda-mazda3": { horsepower: 186, torque: 186, engine: "2.5L I4", curbWeight: 2954, zero60Time: 7.4, powerToWeightRatio: 0.0630 },
  "2022-mazda-mazda3": { horsepower: 186, torque: 186, engine: "2.5L I4", curbWeight: 2954, zero60Time: 7.4, powerToWeightRatio: 0.0630 },
  "2023-mazda-mazda3": { horsepower: 186, torque: 186, engine: "2.5L I4", curbWeight: 2990, zero60Time: 7.5, powerToWeightRatio: 0.0622 },
  "2024-mazda-mazda3": { horsepower: 186, torque: 186, engine: "2.5L I4", curbWeight: 2990, zero60Time: 7.5, powerToWeightRatio: 0.0622 },
  "2020-mazda-cx-5": { horsepower: 187, torque: 186, engine: "2.5L I4", curbWeight: 3532, zero60Time: 7.8, powerToWeightRatio: 0.0529 },
  "2021-mazda-cx-5": { horsepower: 187, torque: 186, engine: "2.5L I4", curbWeight: 3532, zero60Time: 7.8, powerToWeightRatio: 0.0529 },
  "2022-mazda-cx-5": { horsepower: 187, torque: 186, engine: "2.5L I4", curbWeight: 3532, zero60Time: 7.8, powerToWeightRatio: 0.0529 },
  "2023-mazda-cx-5": { horsepower: 187, torque: 186, engine: "2.5L I4", curbWeight: 3565, zero60Time: 7.9, powerToWeightRatio: 0.0525 },
  "2024-mazda-cx-5": { horsepower: 187, torque: 186, engine: "2.5L I4", curbWeight: 3565, zero60Time: 7.9, powerToWeightRatio: 0.0525 },
  "2020-mazda-cx-9": { horsepower: 227, torque: 310, engine: "2.5L Turbo I4", curbWeight: 4305, zero60Time: 7.1, powerToWeightRatio: 0.0527 },
  "2021-mazda-cx-9": { horsepower: 227, torque: 310, engine: "2.5L Turbo I4", curbWeight: 4305, zero60Time: 7.1, powerToWeightRatio: 0.0527 },
  "2022-mazda-cx-9": { horsepower: 227, torque: 310, engine: "2.5L Turbo I4", curbWeight: 4305, zero60Time: 7.1, powerToWeightRatio: 0.0527 },
  "2023-mazda-cx-9": { horsepower: 227, torque: 310, engine: "2.5L Turbo I4", curbWeight: 4340, zero60Time: 7.2, powerToWeightRatio: 0.0523 },
  "2024-mazda-cx-90": { horsepower: 280, torque: 332, engine: "3.3L Turbo I6", curbWeight: 4422, zero60Time: 6.3, powerToWeightRatio: 0.0633 },
  
  // Volkswagen
  "2020-volkswagen-jetta": { horsepower: 147, torque: 184, engine: "1.4L Turbo I4", curbWeight: 2968, zero60Time: 8.3, powerToWeightRatio: 0.0495 },
  "2021-volkswagen-jetta": { horsepower: 147, torque: 184, engine: "1.4L Turbo I4", curbWeight: 2968, zero60Time: 8.3, powerToWeightRatio: 0.0495 },
  "2022-volkswagen-jetta": { horsepower: 158, torque: 184, engine: "1.5L Turbo I4", curbWeight: 2968, zero60Time: 7.9, powerToWeightRatio: 0.0532 },
  "2023-volkswagen-jetta": { horsepower: 158, torque: 184, engine: "1.5L Turbo I4", curbWeight: 3000, zero60Time: 8.0, powerToWeightRatio: 0.0527 },
  "2024-volkswagen-jetta": { horsepower: 158, torque: 184, engine: "1.5L Turbo I4", curbWeight: 3000, zero60Time: 8.0, powerToWeightRatio: 0.0527 },
  "2020-volkswagen-tiguan": { horsepower: 184, torque: 221, engine: "2.0L Turbo I4", curbWeight: 3825, zero60Time: 8.3, powerToWeightRatio: 0.0481 },
  "2021-volkswagen-tiguan": { horsepower: 184, torque: 221, engine: "2.0L Turbo I4", curbWeight: 3825, zero60Time: 8.3, powerToWeightRatio: 0.0481 },
  "2022-volkswagen-tiguan": { horsepower: 184, torque: 221, engine: "2.0L Turbo I4", curbWeight: 3825, zero60Time: 8.3, powerToWeightRatio: 0.0481 },
  "2023-volkswagen-tiguan": { horsepower: 184, torque: 221, engine: "2.0L Turbo I4", curbWeight: 3860, zero60Time: 8.4, powerToWeightRatio: 0.0477 },
  "2024-volkswagen-tiguan": { horsepower: 184, torque: 221, engine: "2.0L Turbo I4", curbWeight: 3860, zero60Time: 8.4, powerToWeightRatio: 0.0477 },
  
  // Tesla
  "2020-tesla-model-3": { horsepower: 283, torque: 307, engine: "Electric Motor", curbWeight: 3582, zero60Time: 5.3, powerToWeightRatio: 0.0790 },
  "2021-tesla-model-3": { horsepower: 283, torque: 307, engine: "Electric Motor", curbWeight: 3582, zero60Time: 5.3, powerToWeightRatio: 0.0790 },
  "2022-tesla-model-3": { horsepower: 283, torque: 307, engine: "Electric Motor", curbWeight: 3648, zero60Time: 5.8, powerToWeightRatio: 0.0776 },
  "2023-tesla-model-3": { horsepower: 283, torque: 307, engine: "Electric Motor", curbWeight: 3862, zero60Time: 5.8, powerToWeightRatio: 0.0733 },
  "2024-tesla-model-3": { horsepower: 283, torque: 307, engine: "Electric Motor", curbWeight: 3862, zero60Time: 5.8, powerToWeightRatio: 0.0733 },
  "2020-tesla-model-y": { horsepower: 384, torque: 376, engine: "Dual Motor Electric", curbWeight: 4416, zero60Time: 4.8, powerToWeightRatio: 0.0870 },
  "2021-tesla-model-y": { horsepower: 384, torque: 376, engine: "Dual Motor Electric", curbWeight: 4416, zero60Time: 4.8, powerToWeightRatio: 0.0870 },
  "2022-tesla-model-y": { horsepower: 384, torque: 376, engine: "Dual Motor Electric", curbWeight: 4416, zero60Time: 4.8, powerToWeightRatio: 0.0870 },
  "2023-tesla-model-y": { horsepower: 384, torque: 376, engine: "Dual Motor Electric", curbWeight: 4450, zero60Time: 4.8, powerToWeightRatio: 0.0863 },
  "2024-tesla-model-y": { horsepower: 384, torque: 376, engine: "Dual Motor Electric", curbWeight: 4450, zero60Time: 4.8, powerToWeightRatio: 0.0863 },
  "2020-tesla-model-s": { horsepower: 670, torque: 487, engine: "Dual Motor Electric", curbWeight: 4883, zero60Time: 3.1, powerToWeightRatio: 0.1372 },
  "2021-tesla-model-s": { horsepower: 670, torque: 487, engine: "Dual Motor Electric", curbWeight: 4883, zero60Time: 3.1, powerToWeightRatio: 0.1372 },
  "2022-tesla-model-s": { horsepower: 670, torque: 487, engine: "Dual Motor Electric", curbWeight: 4883, zero60Time: 3.1, powerToWeightRatio: 0.1372 },
  "2023-tesla-model-s": { horsepower: 670, torque: 487, engine: "Dual Motor Electric", curbWeight: 4920, zero60Time: 3.2, powerToWeightRatio: 0.1362 },
  "2024-tesla-model-s": { horsepower: 670, torque: 487, engine: "Dual Motor Electric", curbWeight: 4920, zero60Time: 3.2, powerToWeightRatio: 0.1362 },
  
  // Jeep
  "2020-jeep-grand-cherokee": { horsepower: 295, torque: 260, engine: "3.6L V6", curbWeight: 4513, zero60Time: 7.5, powerToWeightRatio: 0.0654 },
  "2021-jeep-grand-cherokee": { horsepower: 295, torque: 260, engine: "3.6L V6", curbWeight: 4513, zero60Time: 7.5, powerToWeightRatio: 0.0654 },
  "2022-jeep-grand-cherokee": { horsepower: 293, torque: 260, engine: "3.6L V6", curbWeight: 4513, zero60Time: 7.4, powerToWeightRatio: 0.0649 },
  "2023-jeep-grand-cherokee": { horsepower: 293, torque: 260, engine: "3.6L V6", curbWeight: 4540, zero60Time: 7.5, powerToWeightRatio: 0.0645 },
  "2024-jeep-grand-cherokee": { horsepower: 293, torque: 260, engine: "3.6L V6", curbWeight: 4540, zero60Time: 7.5, powerToWeightRatio: 0.0645 },
  "2020-jeep-wrangler": { horsepower: 285, torque: 260, engine: "3.6L V6", curbWeight: 4012, zero60Time: 7.5, powerToWeightRatio: 0.0710 },
  "2021-jeep-wrangler": { horsepower: 285, torque: 260, engine: "3.6L V6", curbWeight: 4012, zero60Time: 7.5, powerToWeightRatio: 0.0710 },
  "2022-jeep-wrangler": { horsepower: 285, torque: 260, engine: "3.6L V6", curbWeight: 4012, zero60Time: 7.5, powerToWeightRatio: 0.0710 },
  "2023-jeep-wrangler": { horsepower: 285, torque: 260, engine: "3.6L V6", curbWeight: 4050, zero60Time: 7.6, powerToWeightRatio: 0.0704 },
  "2024-jeep-wrangler": { horsepower: 285, torque: 260, engine: "3.6L V6", curbWeight: 4050, zero60Time: 7.6, powerToWeightRatio: 0.0704 },
  
  // RAM
  "2020-ram-1500": { horsepower: 395, torque: 410, engine: "5.7L V8", curbWeight: 5151, zero60Time: 6.4, powerToWeightRatio: 0.0767 },
  "2021-ram-1500": { horsepower: 395, torque: 410, engine: "5.7L V8", curbWeight: 5151, zero60Time: 6.4, powerToWeightRatio: 0.0767 },
  "2022-ram-1500": { horsepower: 395, torque: 410, engine: "5.7L V8", curbWeight: 5151, zero60Time: 6.4, powerToWeightRatio: 0.0767 },
  "2023-ram-1500": { horsepower: 395, torque: 410, engine: "5.7L V8", curbWeight: 5200, zero60Time: 6.5, powerToWeightRatio: 0.0760 },
  "2024-ram-1500": { horsepower: 395, torque: 410, engine: "5.7L V8", curbWeight: 5200, zero60Time: 6.5, powerToWeightRatio: 0.0760 },
  
  // GMC
  "2020-gmc-sierra": { horsepower: 355, torque: 383, engine: "5.3L V8", curbWeight: 4735, zero60Time: 6.5, powerToWeightRatio: 0.0750 },
  "2021-gmc-sierra": { horsepower: 355, torque: 383, engine: "5.3L V8", curbWeight: 4735, zero60Time: 6.5, powerToWeightRatio: 0.0750 },
  "2022-gmc-sierra": { horsepower: 355, torque: 383, engine: "5.3L V8", curbWeight: 4735, zero60Time: 6.5, powerToWeightRatio: 0.0750 },
  "2023-gmc-sierra": { horsepower: 355, torque: 383, engine: "5.3L V8", curbWeight: 4770, zero60Time: 6.6, powerToWeightRatio: 0.0744 },
  "2024-gmc-sierra": { horsepower: 355, torque: 383, engine: "5.3L V8", curbWeight: 4770, zero60Time: 6.6, powerToWeightRatio: 0.0744 },
  "2020-gmc-yukon": { horsepower: 355, torque: 383, engine: "5.3L V8", curbWeight: 5617, zero60Time: 6.8, powerToWeightRatio: 0.0632 },
  "2021-gmc-yukon": { horsepower: 355, torque: 383, engine: "5.3L V8", curbWeight: 5617, zero60Time: 6.8, powerToWeightRatio: 0.0632 },
  "2022-gmc-yukon": { horsepower: 355, torque: 383, engine: "5.3L V8", curbWeight: 5617, zero60Time: 6.8, powerToWeightRatio: 0.0632 },
  "2023-gmc-yukon": { horsepower: 355, torque: 383, engine: "5.3L V8", curbWeight: 5650, zero60Time: 6.9, powerToWeightRatio: 0.0628 },
  "2024-gmc-yukon": { horsepower: 355, torque: 383, engine: "5.3L V8", curbWeight: 5650, zero60Time: 6.9, powerToWeightRatio: 0.0628 },
  
  // Dodge
  "2020-dodge-charger": { horsepower: 292, torque: 260, engine: "3.6L V6", curbWeight: 4186, zero60Time: 6.3, powerToWeightRatio: 0.0698 },
  "2021-dodge-charger": { horsepower: 292, torque: 260, engine: "3.6L V6", curbWeight: 4186, zero60Time: 6.3, powerToWeightRatio: 0.0698 },
  "2022-dodge-charger": { horsepower: 292, torque: 260, engine: "3.6L V6", curbWeight: 4186, zero60Time: 6.3, powerToWeightRatio: 0.0698 },
  "2023-dodge-charger": { horsepower: 292, torque: 260, engine: "3.6L V6", curbWeight: 4220, zero60Time: 6.4, powerToWeightRatio: 0.0692 },
  "2024-dodge-charger": { horsepower: 420, torque: 469, engine: "3.0L Twin-Turbo I6", curbWeight: 4400, zero60Time: 4.7, powerToWeightRatio: 0.0955 },
  "2020-dodge-challenger": { horsepower: 305, torque: 268, engine: "3.6L V6", curbWeight: 3842, zero60Time: 6.0, powerToWeightRatio: 0.0794 },
  "2021-dodge-challenger": { horsepower: 305, torque: 268, engine: "3.6L V6", curbWeight: 3842, zero60Time: 6.0, powerToWeightRatio: 0.0794 },
  "2022-dodge-challenger": { horsepower: 305, torque: 268, engine: "3.6L V6", curbWeight: 3842, zero60Time: 6.0, powerToWeightRatio: 0.0794 },
  "2023-dodge-challenger": { horsepower: 305, torque: 268, engine: "3.6L V6", curbWeight: 3880, zero60Time: 6.1, powerToWeightRatio: 0.0786 },
  
  // Porsche
  "2020-porsche-911": { horsepower: 379, torque: 331, engine: "3.0L Twin-Turbo H6", curbWeight: 3354, zero60Time: 4.0, powerToWeightRatio: 0.1130 },
  "2021-porsche-911": { horsepower: 379, torque: 331, engine: "3.0L Twin-Turbo H6", curbWeight: 3354, zero60Time: 4.0, powerToWeightRatio: 0.1130 },
  "2022-porsche-911": { horsepower: 379, torque: 331, engine: "3.0L Twin-Turbo H6", curbWeight: 3354, zero60Time: 4.0, powerToWeightRatio: 0.1130 },
  "2023-porsche-911": { horsepower: 379, torque: 331, engine: "3.0L Twin-Turbo H6", curbWeight: 3390, zero60Time: 4.1, powerToWeightRatio: 0.1118 },
  "2024-porsche-911": { horsepower: 379, torque: 331, engine: "3.0L Twin-Turbo H6", curbWeight: 3390, zero60Time: 4.1, powerToWeightRatio: 0.1118 },
  "2020-porsche-cayenne": { horsepower: 335, torque: 332, engine: "3.0L Turbo V6", curbWeight: 4377, zero60Time: 5.9, powerToWeightRatio: 0.0765 },
  "2021-porsche-cayenne": { horsepower: 335, torque: 332, engine: "3.0L Turbo V6", curbWeight: 4377, zero60Time: 5.9, powerToWeightRatio: 0.0765 },
  "2022-porsche-cayenne": { horsepower: 335, torque: 332, engine: "3.0L Turbo V6", curbWeight: 4377, zero60Time: 5.9, powerToWeightRatio: 0.0765 },
  "2023-porsche-cayenne": { horsepower: 348, torque: 369, engine: "3.0L Turbo V6", curbWeight: 4420, zero60Time: 5.6, powerToWeightRatio: 0.0787 },
  "2024-porsche-cayenne": { horsepower: 348, torque: 369, engine: "3.0L Turbo V6", curbWeight: 4420, zero60Time: 5.6, powerToWeightRatio: 0.0787 },
};

export function getBaselineSpecs(year: number, make: string, model: string) {
  // Normalize the key - handle common variations
  const normalizedMake = make.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-');
  const normalizedModel = model.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-');
  const key = `${year}-${normalizedMake}-${normalizedModel}`;
  
  console.log(`[Performance API] Looking up baseline specs for key: ${key}`);
  
  // Try exact match first
  if (BASELINE_SPECS[key]) {
    console.log(`[Performance API] Found exact match for ${key}`);
    return { ...BASELINE_SPECS[key], source: "baseline" };
  }
  
  // Try closest year match (within 3 years)
  for (let offset = 1; offset <= 3; offset++) {
    const keyBefore = `${year - offset}-${normalizedMake}-${normalizedModel}`;
    const keyAfter = `${year + offset}-${normalizedMake}-${normalizedModel}`;
    if (BASELINE_SPECS[keyBefore]) {
      console.log(`[Performance API] Found nearby year match: ${keyBefore}`);
      return { ...BASELINE_SPECS[keyBefore], source: "baseline" };
    }
    if (BASELINE_SPECS[keyAfter]) {
      console.log(`[Performance API] Found nearby year match: ${keyAfter}`);
      return { ...BASELINE_SPECS[keyAfter], source: "baseline" };
    }
  }
  
  // Try to find any matching make/model (ignore year)
  for (const specKey of Object.keys(BASELINE_SPECS)) {
    if (specKey.includes(`-${normalizedMake}-${normalizedModel}`)) {
      console.log(`[Performance API] Found make/model match: ${specKey}`);
      return { ...BASELINE_SPECS[specKey], source: "baseline" };
    }
  }
  
  console.log(`[Performance API] No baseline specs found for ${key}`);
  return null;
}

export function estimatePowerToWeightRatio(hp: number, weight: number): number {
  if (!hp || !weight) return 0;
  return parseFloat((hp / weight).toFixed(4));
}

export function estimate0to60Time(hp: number, torque: number, weight: number): number {
  if (!hp || !weight) return 0;
  const ratio = hp / weight;
  const estimated = 9.5 - (ratio * 50);
  return parseFloat(Math.max(2.5, Math.min(12.0, estimated)).toFixed(1));
}
