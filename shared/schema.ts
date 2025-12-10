// Database schema following javascript_log_in_with_replit and javascript_database blueprints
import { sql, relations } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// =====================================================
// WARNING LIGHT TYPES AND DEFINITIONS
// =====================================================

export type WarningLight = {
  id: string;
  name: string;
  active: boolean;
  detectedDate?: Date | string;
};

export type WarningLightDefinition = {
  id: string;
  name: string;
  category: "critical" | "warning" | "info" | "adas" | "hybrid_ev" | "drivetrain" | "body_security" | "lighting";
  group: string;
  icon: string;
  meaning: string;
  commonCauses: string[];
  severity: 1 | 2 | 3 | 4 | 5;
  safetyLevel: "stop_driving" | "service_soon" | "normal";
  recommendedAction: string;
  affectsSystem: string;
};

export const WARNING_LIGHT_DEFINITIONS: WarningLightDefinition[] = [
  // CRITICAL CATEGORY (Red - 16 lights)
  { id: "check_engine", name: "Check Engine", category: "critical", group: "Engine Control", icon: "AlertTriangle", meaning: "Engine control system detected a malfunction that could affect emissions or performance", commonCauses: ["Faulty oxygen sensor", "Loose or missing gas cap", "Catalytic converter issues", "Bad spark plugs", "Engine knock detected"], severity: 4, safetyLevel: "service_soon", recommendedAction: "Have the engine scanned with a diagnostic tool to determine the exact issue. Do not ignore as it may affect fuel efficiency and emissions.", affectsSystem: "Engine Control System" },
  { id: "battery_charging", name: "Battery/Alternator", category: "critical", group: "Electrical", icon: "Battery", meaning: "Charging system is not maintaining proper battery voltage", commonCauses: ["Failed alternator", "Worn serpentine belt", "Bad battery terminals", "Faulty voltage regulator", "Corroded battery connections"], severity: 5, safetyLevel: "stop_driving", recommendedAction: "Stop driving immediately and have the charging system tested. Risk of complete electrical failure.", affectsSystem: "Electrical System" },
  { id: "brake_system", name: "Brake System Warning", category: "critical", group: "Braking System", icon: "AlertCircle", meaning: "Brake system pressure or performance is compromised", commonCauses: ["Low brake fluid", "Worn brake pads", "Air in brake lines", "Failed brake master cylinder", "Brake line leak"], severity: 5, safetyLevel: "stop_driving", recommendedAction: "Stop immediately and have brakes inspected. Do not drive until brakes are verified safe.", affectsSystem: "Braking System" },
  { id: "oil_pressure", name: "Oil Pressure", category: "critical", group: "Engine Lubrication", icon: "Droplets", meaning: "Engine oil pressure has dropped below safe operating levels", commonCauses: ["Low oil level", "Oil pump failure", "Worn bearings", "Clogged oil filter", "Faulty pressure sensor"], severity: 5, safetyLevel: "stop_driving", recommendedAction: "Pull over safely immediately. Check oil level and add if low. Have engine pressure tested if light persists.", affectsSystem: "Lubrication System" },
  { id: "engine_overtemp", name: "Engine Overheat", category: "critical", group: "Engine Cooling", icon: "Thermometer", meaning: "Engine temperature is above safe operating range", commonCauses: ["Low coolant level", "Thermostat failure", "Water pump failure", "Cooling fan malfunction", "Radiator blockage"], severity: 5, safetyLevel: "stop_driving", recommendedAction: "Pull over safely and turn off the engine immediately. Allow to cool before checking coolant level.", affectsSystem: "Cooling System" },
  { id: "coolant_low", name: "Coolant Level Low", category: "critical", group: "Engine Cooling", icon: "AlertTriangle", meaning: "Engine coolant level has dropped below safe minimum", commonCauses: ["Coolant leak", "Evaporation", "Faulty sensor", "Head gasket leak", "Water pump seal failure"], severity: 5, safetyLevel: "stop_driving", recommendedAction: "Stop and add coolant when engine is cool. Identify and fix any leaks. Do not continue driving with low coolant.", affectsSystem: "Cooling System" },
  { id: "engine_malfunction", name: "Engine Malfunction", category: "critical", group: "Engine Control", icon: "AlertTriangle", meaning: "Serious engine malfunction detected by control module", commonCauses: ["Multiple sensor failures", "Ignition system issues", "Fuel injection problems", "Compression loss", "Exhaust system damage"], severity: 4, safetyLevel: "service_soon", recommendedAction: "Have engine fully scanned with diagnostic computer. Severe engine damage possible if ignored.", affectsSystem: "Engine Management System" },
  { id: "low_oil_level", name: "Low Oil Level", category: "critical", group: "Engine Lubrication", icon: "Droplets", meaning: "Engine oil level is below minimum safe level", commonCauses: ["Oil leak", "Normal consumption", "Burned oil", "Overfilled previously", "Faulty gauge"], severity: 4, safetyLevel: "service_soon", recommendedAction: "Add oil immediately at safe location. If level drops frequently, inspect for leaks. Engine damage risk with low oil.", affectsSystem: "Lubrication System" },
  { id: "abs_fault", name: "ABS Fault", category: "critical", group: "Braking System", icon: "Shield", meaning: "Anti-lock braking system has a critical fault", commonCauses: ["ABS sensor failure", "Brake line air", "Faulty ABS module", "Low brake fluid", "Wiring issues"], severity: 4, safetyLevel: "service_soon", recommendedAction: "Have ABS system scanned. Vehicle can still brake normally but without anti-lock protection. Seek service soon.", affectsSystem: "Braking System" },
  { id: "airbag", name: "Airbag/SRS", category: "critical", group: "Safety Systems", icon: "AlertTriangle", meaning: "Supplemental Restraint System airbags are not operational", commonCauses: ["Impact sensor failure", "Airbag module malfunction", "Wiring damage", "Battery disconnect", "Deployment history"], severity: 5, safetyLevel: "service_soon", recommendedAction: "Have the SRS system scanned immediately. Airbags may not deploy in a collision. Do not drive extensively.", affectsSystem: "Safety System" },
  { id: "steering_lock", name: "Steering Lock Warning", category: "critical", group: "Steering", icon: "Lock", meaning: "Power steering lock or immobilizer system activated abnormally", commonCauses: ["Faulty power steering motor", "Immobilizer glitch", "Steering column sensor", "Electrical fault", "Security system error"], severity: 4, safetyLevel: "stop_driving", recommendedAction: "Stop driving and have steering system checked immediately. Steering may be locked or partially disabled.", affectsSystem: "Steering System" },
  { id: "brake_pad_wear", name: "Brake Pad Wear", category: "critical", group: "Braking System", icon: "AlertCircle", meaning: "Brake pads have worn below safe operating thickness", commonCauses: ["Normal wear and tear", "Aggressive braking style", "Faulty brake pad sensor", "Worn rotors", "Brake fluid contamination"], severity: 4, safetyLevel: "service_soon", recommendedAction: "Have brake pads replaced soon. Continued driving will damage rotors and reduce braking performance.", affectsSystem: "Braking System" },
  { id: "ebd_fault", name: "EBD Fault", category: "critical", group: "Braking System", icon: "AlertTriangle", meaning: "Electronic Brake force Distribution system has failed", commonCauses: ["ABS module issue", "Wheel speed sensor", "Brake fluid pressure", "Electrical fault", "Sensor wiring damage"], severity: 4, safetyLevel: "service_soon", recommendedAction: "Have EBD system diagnosed. Braking may be unbalanced. Avoid aggressive braking and seek service.", affectsSystem: "Braking System" },
  { id: "transmission_overheat", name: "Transmission Overheat", category: "critical", group: "Transmission", icon: "Thermometer", meaning: "Transmission fluid temperature critically high", commonCauses: ["Low transmission fluid", "Transmission overuse (towing)", "Cooling system failure", "Torque converter issue", "Blocked transmission cooler"], severity: 5, safetyLevel: "stop_driving", recommendedAction: "Stop driving immediately and let transmission cool. Reduce load if towing. Have transmission checked for damage.", affectsSystem: "Transmission System" },
  { id: "transmission_fault", name: "Transmission Fault", category: "critical", group: "Transmission", icon: "AlertTriangle", meaning: "Transmission control module detected a serious malfunction", commonCauses: ["Shift solenoid failure", "Internal transmission wear", "Transmission fluid low/dirty", "Electrical fault", "Torque converter issue"], severity: 5, safetyLevel: "stop_driving", recommendedAction: "Avoid aggressive driving and seek immediate service. Do not tow or carry heavy loads.", affectsSystem: "Transmission System" },
  { id: "hybrid_ev_fault", name: "Hybrid/EV System Fault", category: "critical", group: "Hybrid/EV", icon: "Zap", meaning: "Hybrid or electric system has detected a critical fault", commonCauses: ["Battery pack failure", "Inverter malfunction", "Motor winding issue", "High voltage connection", "Control module error"], severity: 5, safetyLevel: "stop_driving", recommendedAction: "Vehicle may enter limp mode. Seek immediate professional service. Do not attempt DIY repairs.", affectsSystem: "Hybrid/EV System" },

  // WARNING CATEGORY (Yellow - 18 lights)
  { id: "tire_pressure", name: "TPMS", category: "warning", group: "Tire System", icon: "Gauge", meaning: "One or more tires have incorrect pressure", commonCauses: ["Under-inflated tires", "Punctured tire", "Temperature change", "Faulty sensor", "Tire leak"], severity: 3, safetyLevel: "service_soon", recommendedAction: "Check all tires when safe to do so. Inflate to recommended pressure found on door jamb. Have punctures repaired if needed.", affectsSystem: "Tire System" },
  { id: "traction_control", name: "Traction Control", category: "warning", group: "Traction/Stability", icon: "Zap", meaning: "Traction control system is not functioning properly", commonCauses: ["Wheel speed sensor failure", "TCS module issue", "ABS system problem", "Brake fluid low", "Electrical fault"], severity: 3, safetyLevel: "service_soon", recommendedAction: "Have the system diagnosed. Vehicle remains safe to drive but may lose traction control assistance.", affectsSystem: "Traction and Stability Control" },
  { id: "stability_control", name: "Stability Control", category: "warning", group: "Traction/Stability", icon: "AlertTriangle", meaning: "Electronic stability control system is not functioning", commonCauses: ["Wheel speed sensor fault", "Stability control module issue", "ABS system problem", "Electrical fault"], severity: 3, safetyLevel: "service_soon", recommendedAction: "Have the stability control system scanned. Exercise caution in slippery conditions. Safe to drive to service center.", affectsSystem: "Stability Control System" },
  { id: "hill_descent_control", name: "Hill Descent Control", category: "warning", group: "Traction/Stability", icon: "AlertTriangle", meaning: "Hill descent control system has a fault", commonCauses: ["ABS system issue", "Wheel speed sensor", "Brake pressure problem", "Electrical fault", "Module malfunction"], severity: 2, safetyLevel: "service_soon", recommendedAction: "Vehicle can still operate but hill descent control unavailable. Use caution on steep descents.", affectsSystem: "Stability Control System" },
  { id: "suspension_warning", name: "Suspension Warning", category: "warning", group: "Suspension", icon: "AlertCircle", meaning: "Suspension system malfunction detected", commonCauses: ["Shock absorber failure", "Spring damage", "Height sensor fault", "Air suspension leak", "Compressor issue"], severity: 3, safetyLevel: "service_soon", recommendedAction: "Have suspension system inspected. Vehicle handling may be compromised. Avoid rough roads.", affectsSystem: "Suspension System" },
  { id: "chassis_control", name: "Chassis Control", category: "warning", group: "Chassis", icon: "AlertTriangle", meaning: "Chassis control system malfunction", commonCauses: ["Sensor failure", "Control module issue", "Electrical fault", "Wiring damage", "Software glitch"], severity: 3, safetyLevel: "service_soon", recommendedAction: "Have chassis control module scanned. Vehicle handling stability affected. Seek service.", affectsSystem: "Chassis Control System" },
  { id: "mass_airflow", name: "Mass Airflow Sensor", category: "warning", group: "Engine Control", icon: "AlertTriangle", meaning: "Mass air flow sensor detected malfunction", commonCauses: ["Sensor contamination", "Broken sensor wire", "Air intake leak", "Engine control fault", "Fuel injection issue"], severity: 3, safetyLevel: "service_soon", recommendedAction: "Have sensor cleaned or replaced. Poor fuel economy and performance expected. Service soon.", affectsSystem: "Engine Management System" },
  { id: "diesel_glow_plug", name: "Diesel Glow Plug", category: "warning", group: "Engine Diesel", icon: "Zap", meaning: "Diesel glow plug system has a fault (diesel engines only)", commonCauses: ["Faulty glow plug", "Glow plug relay failure", "Wiring issue", "Control module fault", "Low battery"], severity: 2, safetyLevel: "service_soon", recommendedAction: "Vehicle can still operate. Cold starting may be difficult. Have glow plug system checked.", affectsSystem: "Diesel Engine System" },
  { id: "dpf_warning", name: "DPF Warning", category: "warning", group: "Emissions", icon: "AlertTriangle", meaning: "Diesel Particulate Filter is clogged or needs regeneration", commonCauses: ["Soot buildup", "Regeneration needed", "Sensor fault", "Fuel quality issue", "Frequent short trips"], severity: 3, safetyLevel: "service_soon", recommendedAction: "Drive at highway speeds to regenerate filter. If persistent, have DPF cleaned or replaced.", affectsSystem: "Emission System" },
  { id: "def_low", name: "DEF/AdBlue Low", category: "warning", group: "Emissions", icon: "AlertCircle", meaning: "Diesel Exhaust Fluid (DEF) level is low (diesel engines)", commonCauses: ["Low DEF level", "Tank leak", "Sensor fault", "Normal consumption"], severity: 2, safetyLevel: "service_soon", recommendedAction: "Refill DEF tank at convenience. Without DEF, vehicle may not start or run.", affectsSystem: "Emission System" },
  { id: "fuel_level_low", name: "Fuel Level Low", category: "warning", group: "Fuel System", icon: "AlertCircle", meaning: "Fuel tank level is critically low", commonCauses: ["Low fuel level", "Faulty fuel gauge sender", "Fuel leak"], severity: 2, safetyLevel: "service_soon", recommendedAction: "Refuel as soon as possible. Running out of fuel can damage fuel pump. If light appears after refueling, have gauge sender checked.", affectsSystem: "Fuel System" },
  { id: "washer_fluid_low", name: "Washer Fluid Low", category: "warning", group: "Visibility", icon: "AlertCircle", meaning: "Windshield washer fluid reservoir is low", commonCauses: ["Low fluid level", "Leak in system", "Frequent use"], severity: 1, safetyLevel: "normal", recommendedAction: "Refill windshield washer fluid at next convenience. This is not urgent.", affectsSystem: "Windshield Cleaning System" },
  { id: "power_steering_fluid", name: "Power Steering Fluid Low", category: "warning", group: "Steering", icon: "AlertTriangle", meaning: "Power steering fluid level is low", commonCauses: ["Low power steering fluid", "Pump leak", "Belt wear", "Electrical fault", "Steering sensor issue"], severity: 3, safetyLevel: "service_soon", recommendedAction: "Check power steering fluid level. Add fluid if low. Steering effort will increase without power steering.", affectsSystem: "Steering System" },
  { id: "catalytic_converter", name: "Catalytic Converter Warning", category: "warning", group: "Emissions", icon: "AlertTriangle", meaning: "Catalytic converter system malfunction", commonCauses: ["Cat converter clogged", "Oxygen sensor failure", "Engine running rich", "Misfiring engine", "System overtemp"], severity: 3, safetyLevel: "service_soon", recommendedAction: "Have catalytic converter and oxygen sensors checked. Avoid idling. Repair needed soon.", affectsSystem: "Emission System" },
  { id: "exhaust_overtemp", name: "Exhaust Overtemperature", category: "warning", group: "Emissions", icon: "Thermometer", meaning: "Exhaust system temperature critically high", commonCauses: ["Catalytic converter blockage", "Rich fuel mixture", "Engine misfire", "Faulty oxygen sensor", "Cooling system issue"], severity: 3, safetyLevel: "service_soon", recommendedAction: "Reduce driving until checked. Have exhaust and oxygen sensors inspected. Avoid idling.", affectsSystem: "Emission System" },
  { id: "emission_system", name: "Emission System Warning", category: "warning", group: "Emissions", icon: "AlertTriangle", meaning: "Emission control system detected a fault", commonCauses: ["EGR valve failure", "Oxygen sensor fault", "EVAP system leak", "Fuel pressure regulator", "Control module error"], severity: 3, safetyLevel: "service_soon", recommendedAction: "Have emission system scanned. Vehicle is safe to drive but needs service soon.", affectsSystem: "Emission System" },
  { id: "hv_battery_temp", name: "High Voltage Battery Temp", category: "warning", group: "Hybrid/EV", icon: "Thermometer", meaning: "Hybrid/EV battery temperature is elevated", commonCauses: ["Excessive charging", "Heavy acceleration", "Ambient temperature", "Battery pack aging", "Thermal management fault"], severity: 3, safetyLevel: "service_soon", recommendedAction: "Allow battery to cool by reducing driving. Have battery management system checked if persistent.", affectsSystem: "Hybrid/EV Battery System" },
  { id: "charging_cable", name: "Charging Cable Connected", category: "warning", group: "Hybrid/EV", icon: "Zap", meaning: "Charging cable still connected (should disconnect before driving)", commonCauses: ["Cable left in socket", "Connector stuck", "Sensor fault", "Driver oversight"], severity: 2, safetyLevel: "normal", recommendedAction: "Disconnect charging cable before driving. Cannot charge while driving. Vehicle may not operate with cable connected.", affectsSystem: "Charging System" },

  // INFO CATEGORY (Green/Blue - 16 lights)
  { id: "eco_mode", name: "ECO Mode", category: "info", group: "Drive Modes", icon: "Leaf", meaning: "Eco/fuel-saving mode is activated", commonCauses: ["Driver activated feature", "System automatic activation", "Fuel economy mode selected"], severity: 1, safetyLevel: "normal", recommendedAction: "This is an informational light. Eco mode reduces performance to improve fuel economy. Deactivate if more power is needed.", affectsSystem: "Fuel Economy System" },
  { id: "sport_mode", name: "Sport Mode", category: "info", group: "Drive Modes", icon: "Zap", meaning: "Sport/high performance mode is activated", commonCauses: ["Driver activated feature", "System automatic activation", "Performance mode selected"], severity: 1, safetyLevel: "normal", recommendedAction: "Informational. Sport mode increases engine responsiveness and transmission shift points. Fuel economy reduced.", affectsSystem: "Engine Management System" },
  { id: "ev_mode", name: "EV Mode", category: "info", group: "Hybrid/EV Modes", icon: "Zap", meaning: "Electric vehicle mode is active (hybrid only)", commonCauses: ["Driver activated", "Automatic activation", "Sufficient battery charge"], severity: 1, safetyLevel: "normal", recommendedAction: "Vehicle running on electric power only. Range limited by battery state of charge.", affectsSystem: "Hybrid/EV System" },
  { id: "snow_mode", name: "Snow Mode", category: "info", group: "Drive Modes", icon: "Cloud", meaning: "Snow/ice traction mode is activated", commonCauses: ["Driver activated", "Automatic activation", "Cold weather conditions"], severity: 1, safetyLevel: "normal", recommendedAction: "Informational. Snow mode optimizes for slippery conditions. Deactivate for normal conditions.", affectsSystem: "Traction Control System" },
  { id: "awd_active", name: "4WD/AWD Active", category: "info", group: "Drivetrain", icon: "Zap", meaning: "All-wheel drive or 4-wheel drive system is engaged", commonCauses: ["Driver activated", "Automatic activation", "Slippery conditions"], severity: 1, safetyLevel: "normal", recommendedAction: "Informational. All wheels are powered. Fuel economy reduced. Disengage for normal highway driving.", affectsSystem: "Drivetrain System" },
  { id: "diff_lock", name: "Differential Lock", category: "info", group: "Drivetrain", icon: "Lock", meaning: "Differential lock is engaged (4WD vehicles)", commonCauses: ["Driver activated", "Off-road mode selected"], severity: 1, safetyLevel: "normal", recommendedAction: "Informational. Locking differential for maximum traction. Disable for highway driving to prevent tire wear.", affectsSystem: "Drivetrain System" },
  { id: "headlights_on", name: "Headlights On", category: "info", group: "Lighting", icon: "Lightbulb", meaning: "Headlights are currently activated", commonCauses: ["Driver activated", "Automatic daytime running", "Auto lights enabled"], severity: 1, safetyLevel: "normal", recommendedAction: "Informational only. Headlights are on. Turn off to preserve battery when not needed.", affectsSystem: "Lighting System" },
  { id: "high_beams", name: "High Beams", category: "info", group: "Lighting", icon: "Lightbulb", meaning: "High beam headlights are activated", commonCauses: ["Driver activated", "High beam lever pulled"], severity: 1, safetyLevel: "normal", recommendedAction: "Informational. High beams provide greater visibility. Lower for approaching traffic.", affectsSystem: "Lighting System" },
  { id: "front_fog", name: "Front Fog Lights", category: "info", group: "Lighting", icon: "Cloud", meaning: "Front fog lights are turned on", commonCauses: ["Driver activated", "Weather conditions", "Manual control"], severity: 1, safetyLevel: "normal", recommendedAction: "Informational. Use only in fog or heavy rain. Turn off in normal weather to preserve battery.", affectsSystem: "Lighting System" },
  { id: "rear_fog", name: "Rear Fog Lights", category: "info", group: "Lighting", icon: "Cloud", meaning: "Rear fog lights are turned on", commonCauses: ["Driver activated", "Weather conditions", "Manual control"], severity: 1, safetyLevel: "normal", recommendedAction: "Informational. Use only in heavy fog. Turn off in normal visibility to avoid glare for others.", affectsSystem: "Lighting System" },
  { id: "drl", name: "Daytime Running Lights", category: "info", group: "Lighting", icon: "Lightbulb", meaning: "Daytime running lights (DRL) are active", commonCauses: ["Automatic activation", "Driver control", "Vehicle running"], severity: 1, safetyLevel: "normal", recommendedAction: "Informational. DRLs improve visibility during day. Automatically controlled on most vehicles.", affectsSystem: "Lighting System" },
  { id: "cruise_control", name: "Cruise Control", category: "info", group: "Convenience", icon: "Gauge", meaning: "Cruise control system is not available or is inactive", commonCauses: ["System deactivated", "Brake applied", "Insufficient speed", "System malfunction"], severity: 1, safetyLevel: "normal", recommendedAction: "Informational. Check that brake is not applied and speed is above minimum threshold.", affectsSystem: "Cruise Control System" },
  { id: "adaptive_cruise", name: "Adaptive Cruise Control", category: "info", group: "Convenience", icon: "Gauge", meaning: "Adaptive cruise control is active", commonCauses: ["Driver activated", "System engagement"], severity: 1, safetyLevel: "normal", recommendedAction: "Informational. Adaptive cruise maintains distance from vehicle ahead. Monitor traffic conditions.", affectsSystem: "Adaptive Cruise Control System" },
  { id: "speed_limiter", name: "Speed Limiter", category: "info", group: "Convenience", icon: "AlertCircle", meaning: "Speed limiter is active", commonCauses: ["Driver activated", "Speed limit set"], severity: 1, safetyLevel: "normal", recommendedAction: "Informational. Vehicle speed is limited to set value. Deactivate when needed.", affectsSystem: "Engine Management System" },
  { id: "key_not_detected", name: "Key Not Detected", category: "info", group: "Security", icon: "Key", meaning: "Vehicle key fob is not detected by the system", commonCauses: ["Key left outside vehicle", "Weak battery in key", "Key range issue", "Sensor fault"], severity: 2, safetyLevel: "normal", recommendedAction: "Informational. Check key fob is with you. Engine stop/start features may not work.", affectsSystem: "Security System" },
  { id: "key_battery_low", name: "Key Battery Low", category: "info", group: "Security", icon: "Battery", meaning: "Smart key fob battery is low", commonCauses: ["Low battery charge", "Frequent use", "Age of battery"], severity: 1, safetyLevel: "normal", recommendedAction: "Replace key fob battery soon. Key may not work reliably. Batteries typically last 3-4 years.", affectsSystem: "Security System" },

  // ADAS CATEGORY (Blue - 11 lights)
  { id: "lane_departure_alert", name: "Lane Departure Alert", category: "adas", group: "Lane Control", icon: "AlertTriangle", meaning: "Lane departure warning system has a fault", commonCauses: ["Camera calibration issue", "Sensor failure", "Software glitch", "Windshield obstruction"], severity: 2, safetyLevel: "service_soon", recommendedAction: "Have camera system and lane detection calibrated. Vehicle remains safe to drive.", affectsSystem: "ADAS System" },
  { id: "lane_keep_assist", name: "Lane Keep Assist", category: "adas", group: "Lane Control", icon: "AlertTriangle", meaning: "Lane keeping assist system malfunction", commonCauses: ["Camera fault", "Steering motor issue", "Sensor misalignment", "Software error"], severity: 2, safetyLevel: "service_soon", recommendedAction: "Have lane assist system scanned and recalibrated. Manual steering required if system down.", affectsSystem: "ADAS System" },
  { id: "forward_collision", name: "Forward Collision Alert", category: "adas", group: "Collision Prevention", icon: "AlertTriangle", meaning: "Forward collision warning system has a fault", commonCauses: ["Radar blocked", "Sensor contamination", "Electrical issue", "Software glitch"], severity: 3, safetyLevel: "service_soon", recommendedAction: "Clean front radar/camera. If persists, have system scanned. Maintain greater following distance.", affectsSystem: "ADAS System" },
  { id: "auto_emergency_brake_disabled", name: "Automatic Emergency Braking Disabled", category: "adas", group: "Collision Prevention", icon: "AlertTriangle", meaning: "Automatic emergency braking system is disabled", commonCauses: ["System fault", "Driver disabled", "System override", "Sensor issue"], severity: 3, safetyLevel: "service_soon", recommendedAction: "Re-enable AEB through settings if intentionally disabled. Have system checked if fault.", affectsSystem: "ADAS System" },
  { id: "blind_spot", name: "Blind Spot Monitoring", category: "adas", group: "Awareness", icon: "AlertTriangle", meaning: "Blind spot monitoring system malfunction", commonCauses: ["Rear sensor failure", "Electrical fault", "Camera damage", "Calibration issue"], severity: 2, safetyLevel: "service_soon", recommendedAction: "Have blind spot sensors checked and recalibrated. Use mirrors for additional awareness.", affectsSystem: "ADAS System" },
  { id: "rear_cross_traffic", name: "Rear Cross Traffic Warning", category: "adas", group: "Awareness", icon: "AlertTriangle", meaning: "Rear cross-traffic alert system has a fault", commonCauses: ["Rear sensor failure", "Calibration issue", "Electrical problem", "Software glitch"], severity: 2, safetyLevel: "service_soon", recommendedAction: "Have system recalibrated. Check for rear bumper damage. Use caution in parking lots.", affectsSystem: "ADAS System" },
  { id: "parking_sensor_fault", name: "Parking Sensor Fault", category: "adas", group: "Parking", icon: "AlertTriangle", meaning: "Parking sensor system malfunction", commonCauses: ["Sensor contamination", "Electrical issue", "Transducer failure", "Wiring damage"], severity: 2, safetyLevel: "service_soon", recommendedAction: "Clean sensors or have replaced. Manual parking may be needed. Backup camera recommended.", affectsSystem: "Parking Assist System" },
  { id: "camera_fault", name: "Camera System Fault", category: "adas", group: "Sensors", icon: "AlertTriangle", meaning: "ADAS camera system has a critical fault", commonCauses: ["Camera damage", "Electrical failure", "Calibration loss", "Connector issue"], severity: 3, safetyLevel: "service_soon", recommendedAction: "Have camera recalibrated or replaced. Many ADAS features disabled without functioning camera.", affectsSystem: "ADAS System" },
  { id: "radar_blocked", name: "Radar Blocked", category: "adas", group: "Sensors", icon: "AlertTriangle", meaning: "Radar sensor is blocked or obstructed", commonCauses: ["Mud/debris on radar", "Snow/ice buildup", "Bumper damage", "Sensor misalignment"], severity: 2, safetyLevel: "normal", recommendedAction: "Clean front bumper area where radar is located. Remove any snow, mud, or debris.", affectsSystem: "ADAS Radar" },
  { id: "lidar_blocked", name: "Lidar Blocked", category: "adas", group: "Sensors", icon: "AlertTriangle", meaning: "LiDAR sensor is blocked or malfunctioning", commonCauses: ["Sensor contamination", "Electrical fault", "Calibration lost", "Water damage"], severity: 3, safetyLevel: "service_soon", recommendedAction: "Clean LiDAR sensor. If persists, have system recalibrated or replaced.", affectsSystem: "ADAS LiDAR" },
  { id: "adas_disabled", name: "ADAS Disabled", category: "adas", group: "System Status", icon: "AlertTriangle", meaning: "Advanced Driver Assistance Systems are disabled", commonCauses: ["System fault", "Driver disabled", "Extreme weather", "Calibration needed"], severity: 2, safetyLevel: "service_soon", recommendedAction: "Check if intentionally disabled through settings. Have system recalibrated or scanned for faults.", affectsSystem: "ADAS System" },

  // HYBRID/EV CATEGORY (Orange - 9 lights)
  { id: "hv_battery_fault", name: "High Voltage Battery Fault", category: "hybrid_ev", group: "Battery System", icon: "Zap", meaning: "High voltage battery system has detected a fault", commonCauses: ["Cell imbalance", "BMS fault", "Connection issue", "Temperature sensor", "Battery aging"], severity: 4, safetyLevel: "service_soon", recommendedAction: "Seek immediate service. Vehicle may have reduced power or enter limp mode. Do not charge.", affectsSystem: "Hybrid/EV Battery System" },
  { id: "inverter_cooling", name: "Inverter Cooling Fault", category: "hybrid_ev", group: "Power Electronics", icon: "Thermometer", meaning: "Inverter cooling system malfunction", commonCauses: ["Coolant leak", "Pump failure", "Fan malfunction", "Sensor fault", "Electrical issue"], severity: 3, safetyLevel: "service_soon", recommendedAction: "Vehicle may overheat. Reduce power demand. Seek service soon. Avoid towing or heavy acceleration.", affectsSystem: "Hybrid/EV Power System" },
  { id: "battery_cooling", name: "Battery Cooling Fault", category: "hybrid_ev", group: "Battery System", icon: "Thermometer", meaning: "Battery thermal management system has failed", commonCauses: ["Coolant leak", "Pump failure", "Fan malfunction", "Sensor fault"], severity: 3, safetyLevel: "service_soon", recommendedAction: "Battery may overheat. Reduce power usage. Allow battery to cool. Seek service soon.", affectsSystem: "Hybrid/EV Battery System" },
  { id: "motor_overheat", name: "Motor Overheat", category: "hybrid_ev", group: "Electric Motor", icon: "Thermometer", meaning: "Electric motor temperature is critically high", commonCauses: ["Heavy acceleration", "Continuous high power", "Cooling system fault", "Ambient temperature"], severity: 3, safetyLevel: "service_soon", recommendedAction: "Reduce power demand and allow motor to cool. Avoid aggressive acceleration and towing.", affectsSystem: "Hybrid/EV Motor System" },
  { id: "regen_braking_limited", name: "Regenerative Braking Limited", category: "hybrid_ev", group: "Braking", icon: "AlertCircle", meaning: "Regenerative braking system is limited or disabled", commonCauses: ["Battery full", "Temperature too low", "System fault", "Motor issue"], severity: 2, safetyLevel: "normal", recommendedAction: "Regenerative braking temporarily unavailable. Normal braking still works. Battery may be fully charged.", affectsSystem: "Hybrid/EV Braking System" },
  { id: "power_reduction", name: "Power Reduction (Turtle Mode)", category: "hybrid_ev", group: "Power Management", icon: "AlertTriangle", meaning: "Vehicle has entered power reduction mode for safety", commonCauses: ["Battery low", "Temperature extreme", "System fault", "Overload condition"], severity: 2, safetyLevel: "normal", recommendedAction: "Vehicle operating at reduced power. Charge battery or allow to cool. Avoid heavy driving.", affectsSystem: "Hybrid/EV System" },
  { id: "charging_progress", name: "Charging in Progress", category: "hybrid_ev", group: "Charging", icon: "Zap", meaning: "Vehicle is currently charging the battery", commonCauses: ["Plugged into charger", "DC charging active", "Normal charging cycle"], severity: 1, safetyLevel: "normal", recommendedAction: "Informational. Vehicle is charging. Do not drive while plugged in. Monitor charge level.", affectsSystem: "Charging System" },
  { id: "fast_charging", name: "Fast Charging", category: "hybrid_ev", group: "Charging", icon: "Zap", meaning: "DC fast charging is active", commonCauses: ["DC charging station", "Quick charge mode", "High power charging"], severity: 1, safetyLevel: "normal", recommendedAction: "Informational. Using fast charging. May generate heat. Battery temperature monitored.", affectsSystem: "Charging System" },
  { id: "charging_port_connected", name: "Charging Port Connected", category: "hybrid_ev", group: "Charging", icon: "Plug", meaning: "Charging cable is connected and ready", commonCauses: ["Cable plugged in", "Awaiting charge start", "Manual connection"], severity: 1, safetyLevel: "normal", recommendedAction: "Informational. Cable is connected. Select charging mode or press start button.", affectsSystem: "Charging System" },

  // DRIVETRAIN CATEGORY (Gray - 7 lights)
  { id: "air_suspension", name: "Air Suspension Fault", category: "drivetrain", group: "Suspension", icon: "AlertTriangle", meaning: "Air suspension system has a malfunction", commonCauses: ["Air spring leak", "Compressor failure", "Sensor fault", "Electrical issue", "Valve malfunction"], severity: 3, safetyLevel: "service_soon", recommendedAction: "Vehicle may lower. Have suspension inspected. Avoid rough roads. Seek service soon.", affectsSystem: "Air Suspension System" },
  { id: "4wd_low", name: "4WD Low", category: "drivetrain", group: "4WD System", icon: "Zap", meaning: "4-wheel drive low range engaged (4WD vehicles)", commonCauses: ["Driver activated", "Off-road mode", "Manual engagement"], severity: 1, safetyLevel: "normal", recommendedAction: "Informational. Low range engaged for maximum torque. Use for off-road or extreme terrain only.", affectsSystem: "4WD System" },
  { id: "4wd_high", name: "4WD High", category: "drivetrain", group: "4WD System", icon: "Zap", meaning: "4-wheel drive high range engaged", commonCauses: ["Driver activated", "All-terrain mode"], severity: 1, safetyLevel: "normal", recommendedAction: "Informational. High range 4WD engaged. Use for normal road driving in difficult conditions.", affectsSystem: "4WD System" },
  { id: "diff_lock_warning", name: "Differential Lock Warning", category: "drivetrain", group: "Drivetrain", icon: "AlertTriangle", meaning: "Differential lock system has a fault", commonCauses: ["Actuator failure", "Electrical issue", "Sensor fault", "Control module error"], severity: 2, safetyLevel: "service_soon", recommendedAction: "Differential lock may not engage properly. Use caution in off-road situations. Seek service.", affectsSystem: "Drivetrain System" },
  { id: "drivetrain_malfunction", name: "Drivetrain Malfunction", category: "drivetrain", group: "Drivetrain", icon: "AlertTriangle", meaning: "Drivetrain control module detected a problem", commonCauses: ["Transmission issue", "Transfer case problem", "Electrical fault", "Sensor failure"], severity: 3, safetyLevel: "service_soon", recommendedAction: "Have drivetrain system scanned. Vehicle may enter limp mode. Avoid towing.", affectsSystem: "Drivetrain System" },
  { id: "trailer_tow_mode", name: "Trailer Tow Mode", category: "drivetrain", group: "Towing", icon: "AlertCircle", meaning: "Trailer tow mode is active", commonCauses: ["Driver activated", "Towing detected", "Manual selection"], severity: 1, safetyLevel: "normal", recommendedAction: "Informational. Tow mode optimizes transmission and cooling for towing. Monitor trailer lights.", affectsSystem: "Transmission System" },
  { id: "trailer_fault", name: "Trailer Wiring Fault", category: "drivetrain", group: "Towing", icon: "AlertTriangle", meaning: "Trailer electrical connection issue", commonCauses: ["Connector corrosion", "Wiring damage", "Blown fuse", "Trailer light failure"], severity: 2, safetyLevel: "normal", recommendedAction: "Check trailer connector and wiring. Ensure lights work. Have connector cleaned if corroded.", affectsSystem: "Trailer Lighting System" },

  // BODY/SECURITY CATEGORY (Purple - 6 lights)
  { id: "door_open", name: "Door Open", category: "body_security", group: "Body", icon: "AlertTriangle", meaning: "One or more doors are not fully closed", commonCauses: ["Door not latched", "Latch mechanism failure", "Sensor fault", "Freezing latch"], severity: 2, safetyLevel: "normal", recommendedAction: "Check all doors are fully closed. If light persists, have door latch inspected.", affectsSystem: "Door Lock System" },
  { id: "hood_open", name: "Hood Open", category: "body_security", group: "Body", icon: "AlertTriangle", meaning: "Hood is not fully closed or latched", commonCauses: ["Hood not latched", "Latch failure", "Sensor fault", "Wind force"], severity: 2, safetyLevel: "stop_driving", recommendedAction: "Pull over safely and close hood. Do not drive with hood open due to visibility/safety hazard.", affectsSystem: "Hood Latch System" },
  { id: "trunk_open", name: "Trunk Open", category: "body_security", group: "Body", icon: "AlertTriangle", meaning: "Trunk or rear hatch is not fully closed", commonCauses: ["Trunk not latched", "Latch failure", "Sensor fault", "Heavy load"], severity: 2, safetyLevel: "normal", recommendedAction: "Close trunk fully. If light persists, have latch mechanism inspected.", affectsSystem: "Trunk Latch System" },
  { id: "convertible_roof", name: "Convertible Roof Not Secured", category: "body_security", group: "Body", icon: "AlertTriangle", meaning: "Convertible top is not fully secured (convertibles only)", commonCauses: ["Top not latched", "Motor fault", "Sensor failure", "Hydraulic issue"], severity: 2, safetyLevel: "normal", recommendedAction: "Ensure convertible top is fully closed and latched. Have system checked if malfunction.", affectsSystem: "Convertible Top System" },
  { id: "immobilizer", name: "Immobilizer Active", category: "body_security", group: "Security", icon: "Lock", meaning: "Vehicle immobilizer is active or has a fault", commonCauses: ["Key not recognized", "Electrical issue", "Module fault", "Software glitch"], severity: 2, safetyLevel: "normal", recommendedAction: "Verify correct key is used. If light persists, vehicle may not start. Have security module scanned.", affectsSystem: "Security System" },
  { id: "security_system", name: "Security System Indicator", category: "body_security", group: "Security", icon: "Lock", meaning: "Security alarm system is armed or has a fault", commonCauses: ["System armed", "Trigger detected", "Sensor fault", "Electrical issue"], severity: 2, safetyLevel: "normal", recommendedAction: "Verify security system is functioning. Disarm if needed. Have sensors checked if false alarms occur.", affectsSystem: "Security System" },

  // LIGHTING CATEGORY (White - 3 lights)
  { id: "start_stop_active", name: "Start/Stop Active", category: "lighting", group: "Engine Management", icon: "Power", meaning: "Auto Start/Stop system is active", commonCauses: ["Engine stopped at light", "System enabled", "Fuel saving mode"], severity: 1, safetyLevel: "normal", recommendedAction: "Informational. Engine automatically stopped to save fuel. Will restart when throttle applied.", affectsSystem: "Start/Stop System" },
  { id: "start_stop_unavailable", name: "Start/Stop Unavailable", category: "lighting", group: "Engine Management", icon: "AlertTriangle", meaning: "Auto Start/Stop system is not available", commonCauses: ["System disabled", "Temperature conditions", "Transmission issue", "Software glitch"], severity: 1, safetyLevel: "normal", recommendedAction: "Informational. Start/Stop feature disabled. Vehicle operates normally. Can be re-enabled through settings.", affectsSystem: "Start/Stop System" },
  { id: "transmission_cool", name: "Transmission Cool Down", category: "lighting", group: "Transmission", icon: "Thermometer", meaning: "Transmission temperature monitoring active", commonCauses: ["Normal operation", "Recent towing", "Heavy driving", "Thermal management"], severity: 1, safetyLevel: "normal", recommendedAction: "Informational. Allow transmission to cool. Reduces power until cooled. Normal after towing.", affectsSystem: "Transmission System" },
];

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (required for Replit Auth)
export const users: any = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  username: varchar("username", { length: 50 }).unique(),
  profileImage: varchar("profile_image"),
  role: varchar("role", { length: 50 }),
  phoneNumber: varchar("phone_number", { length: 20 }),
  workEmail: varchar("work_email", { length: 255 }),
  instagram: varchar("instagram", { length: 100 }),
  twitter: varchar("twitter", { length: 100 }),
  location: varchar("location", { length: 200 }),
  birthday: timestamp("birthday"),
  bio: text("bio"),
  isVerified: integer("is_verified").default(0).notNull(),
  preferredLatitude: text("preferred_latitude"),
  preferredLongitude: text("preferred_longitude"),
  preferredLocationName: varchar("preferred_location_name", { length: 200 }),
  preferredZipCode: varchar("preferred_zip_code", { length: 10 }),
  subscriptionTier: varchar("subscription_tier", { length: 20 }).default("free").notNull(),
  mechanicListingId: varchar("mechanic_listing_id").references((): any => mechanics.id, { onDelete: "set null" }),
  pending_requests: jsonb("pending_requests").$type<string[]>().default([]),
  sent_requests: jsonb("sent_requests").$type<string[]>().default([]),
  friends: jsonb("friends").$type<string[]>().default([]),
  followers: jsonb("followers").$type<string[]>().default([]),
  following: jsonb("following").$type<string[]>().default([]),
  notifications: jsonb("notifications").$type<string[]>().default([]),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_users_username").on(table.username),
]);

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// Update profile schema for user-editable fields
export const updateProfileSchema = z.object({
  firstName: z.string().min(1).max(100).optional(),
  lastName: z.string().min(1).max(100).optional(),
  phoneNumber: z.string().max(20).optional(),
  workEmail: z.string().email().max(255).optional().or(z.literal("")),
  instagram: z.string().max(100).optional(),
  twitter: z.string().max(100).optional(),
  location: z.string().max(200).optional(),
  birthday: z.string().or(z.date()).optional(),
  bio: z.string().max(500).optional(),
});

export type UpdateProfile = z.infer<typeof updateProfileSchema>;

// Vehicles table
export const vehicles = pgTable("vehicles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  make: varchar("make", { length: 100 }).notNull(),
  model: varchar("model", { length: 100 }).notNull(),
  year: integer("year").notNull(),
  vehicleType: varchar("vehicle_type", { length: 20 }).notNull(), // 'gas', 'diesel', 'electric', or 'hybrid'
  currentMileage: integer("current_mileage").notNull().default(0),
  lastServiceMileage: integer("last_service_mileage"), // Required for EvoSync AI accuracy
  lastServiceDate: timestamp("last_service_date"), // Required for EvoSync AI accuracy
  vin: varchar("vin", { length: 17 }),
  licensePlate: varchar("license_plate", { length: 20 }),
  color: varchar("color", { length: 50 }),
  nickname: varchar("nickname", { length: 100 }),
  oilType: varchar("oil_type", { length: 30 }), // Now required for non-EV vehicles
  drivingBehavior: varchar("driving_behavior", { length: 30 }), // Now required
  batteryHealthPercentage: integer("battery_health_percentage"), // For EV only
  warningLights: jsonb("warning_lights").$type<WarningLight[]>().default([]), // Array of active warning lights
  drivingEnvironment: varchar("driving_environment", { length: 50 }), // Optional: 'city', 'mixed', or 'highway' - maps to 80/20, 50/50, 20/80 ratios
  climate: varchar("climate", { length: 100 }), // Optional: climate/weather conditions (e.g., "hot/humid", "cold/snowy")
  condition: varchar("condition", { length: 20 }), // Required: vehicle condition rating (Excellent, Good, Fair, Poor, Needs Repair)
  vehicleConditionNotes: text("vehicle_condition_notes"), // Optional: user notes about vehicle condition
  lastServiceType: varchar("last_service_type", { length: 50 }), // Track last service type for AI context
  // NHTSA data fields
  nhtsaMake: varchar("nhtsa_make", { length: 100 }), // Decoded make from NHTSA VIN decoder
  nhtsaModel: varchar("nhtsa_model", { length: 100 }), // Decoded model from NHTSA VIN decoder
  nhtsaYear: integer("nhtsa_year"), // Decoded year from NHTSA VIN decoder
  nhtsaRecalls: jsonb("nhtsa_recalls"), // Active recalls from NHTSA
  nhtsaSafetyRatings: jsonb("nhtsa_safety_ratings"), // Safety ratings from NHTSA
  nhtsaSpecs: jsonb("nhtsa_specs"), // Vehicle specifications from NHTSA VIN decoder
  nhtsaComplaints: jsonb("nhtsa_complaints"), // ODI Complaints from NHTSA
  nhtsaInvestigations: jsonb("nhtsa_investigations"), // ODI Investigations from NHTSA
  nhtsaCommunications: jsonb("nhtsa_communications"), // TSBs/Service Bulletins from NHTSA
  nhtsaCrashTests: jsonb("nhtsa_crash_tests"), // NCAP Crash Test results from NHTSA
  nhtsaIntelligence: jsonb("nhtsa_intelligence"), // Full EvoSync NHTSA Intelligence Report
  nhtsaLastUpdated: timestamp("nhtsa_last_updated"), // Last time NHTSA data was refreshed
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const vehiclesRelations = relations(vehicles, ({ one, many }) => ({
  user: one(users, {
    fields: [vehicles.userId],
    references: [users.id],
  }),
  maintenanceRecords: many(maintenanceRecords),
}));

export const insertVehicleSchema = createInsertSchema(vehicles).omit({
  id: true,
  userId: true, // Server will set this from authenticated user
  createdAt: true,
  updatedAt: true,
  licensePlate: true, // Remove license plate from form
}).extend({
  year: z.number().int().min(1900, "Year is required").max(new Date().getFullYear(), "Year cannot be in the future"),
  make: z.string().min(1, "Make is required for EvoSync").trim(),
  model: z.string().min(1, "Model is required for EvoSync").trim(),
  currentMileage: z.number().int().min(0, "Mileage is required for EvoSync").refine(val => val !== undefined && val !== null, "Mileage is required for EvoSync"),
  lastServiceMileage: z.number().int().min(0, "Last Service Mileage is required").refine(val => val !== undefined && val !== null, "Last Service Mileage is required"),
  lastServiceDate: z.date().or(z.string()).refine(val => val !== undefined && val !== null, "Last Service Date is required"),
  vehicleType: z.enum(["gas", "diesel", "electric", "hybrid"], { errorMap: () => ({ message: "Fuel Type is required for EvoSync" }) }),
  vin: z.string().max(17).optional(), // VIN is optional for convenience only
  oilType: z.string().optional(), // Will be required conditionally for non-EV
  drivingBehavior: z.enum(["normal", "light", "aggressive"], { errorMap: () => ({ message: "Driving Behavior is required for EvoSync" }) }),
  batteryHealthPercentage: z.number().int().min(0).max(100).optional(), // For EV only
  // Optional fields for improved AI accuracy
  warningLights: z.array(z.object({
    id: z.string(),
    name: z.string(),
    active: z.boolean(),
    detectedDate: z.date().or(z.string()).optional(),
  })).optional().default([]),
  drivingEnvironment: z.enum(["city", "mixed", "highway"]).optional(),
  climate: z.string().max(100).optional(),
  condition: z.enum(["Excellent", "Good", "Fair", "Poor", "Needs Repair"], { errorMap: () => ({ message: "Vehicle Condition is required" }) }),
  vehicleConditionNotes: z.string().max(1000).optional(),
  nickname: z.string().max(100).optional(),
  color: z.string().max(50).optional(),
});

export type InsertVehicle = z.infer<typeof insertVehicleSchema>;
export type Vehicle = typeof vehicles.$inferSelect;

export const updateVehicleSchema = createInsertSchema(vehicles).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
  licensePlate: true,
}).partial().extend({
  currentMileage: z.number().int().min(0).optional(),
});

export type UpdateVehicle = z.infer<typeof updateVehicleSchema>;

// Maintenance Records table
export const maintenanceRecords = pgTable("maintenance_records", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
  category: varchar("category", { length: 50 }).notNull(),
  partName: varchar("part_name", { length: 200 }),
  serviceType: varchar("service_type", { length: 100 }),
  date: timestamp("date").notNull(),
  mileage: integer("mileage"),
  cost: integer("cost"),
  notes: text("notes"),
  templateId: varchar("template_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_maintenance_records_user_id").on(table.userId),
  index("idx_maintenance_records_vehicle_id").on(table.vehicleId),
  index("idx_maintenance_records_date").on(table.date),
  index("idx_maintenance_records_category").on(table.category),
]);

export const maintenanceRecordsRelations = relations(maintenanceRecords, ({ one }) => ({
  vehicle: one(vehicles, {
    fields: [maintenanceRecords.vehicleId],
    references: [vehicles.id],
  }),
  user: one(users, {
    fields: [maintenanceRecords.userId],
    references: [users.id],
  }),
}));

export const insertMaintenanceRecordSchema = createInsertSchema(maintenanceRecords).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  category: z.string(),
  date: z.date().or(z.string()),
  cost: z.number().int().optional(),
  mileage: z.number().int().optional(),
});

export type InsertMaintenanceRecord = z.infer<typeof insertMaintenanceRecordSchema>;
export type MaintenanceRecord = typeof maintenanceRecords.$inferSelect;

// Maintenance Templates table
export const maintenanceTemplates = pgTable("maintenance_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  category: varchar("category", { length: 50 }).notNull(),
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  intervalMileage: integer("interval_mileage"),
  intervalMonths: integer("interval_months"),
  estimatedCost: integer("estimated_cost"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertMaintenanceTemplateSchema = createInsertSchema(maintenanceTemplates).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertMaintenanceTemplate = z.infer<typeof insertMaintenanceTemplateSchema>;
export type MaintenanceTemplate = typeof maintenanceTemplates.$inferSelect;

// Add Vehicle Documents table for uploaded service documents
export const vehicleDocuments = pgTable("vehicle_documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
  maintenanceRecordId: varchar("maintenance_record_id").references(() => maintenanceRecords.id, { onDelete: "set null" }),
  fileName: varchar("file_name", { length: 255 }).notNull(),
  fileType: varchar("file_type", { length: 50 }).notNull(), // pdf, jpg, png, etc
  fileSize: integer("file_size").notNull(), // Size in bytes
  fileUrl: varchar("file_url", { length: 500 }).notNull(),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
  extractedText: text("extracted_text"), // Store extracted text from vision API or OCR
  documentType: varchar("document_type", { length: 50 }), // 'receipt', 'invoice', 'warranty', 'diagnostic', 'recall', 'other'
}, (table) => [
  index("idx_vehicle_documents_user_id").on(table.userId),
  index("idx_vehicle_documents_vehicle_id").on(table.vehicleId),
  index("idx_vehicle_documents_maintenance_record_id").on(table.maintenanceRecordId),
]);

export const vehicleDocumentsRelations = relations(vehicleDocuments, ({ one }) => ({
  user: one(users, {
    fields: [vehicleDocuments.userId],
    references: [users.id],
  }),
  vehicle: one(vehicles, {
    fields: [vehicleDocuments.vehicleId],
    references: [vehicles.id],
  }),
  maintenanceRecord: one(maintenanceRecords, {
    fields: [vehicleDocuments.maintenanceRecordId],
    references: [maintenanceRecords.id],
  }),
}));

export const insertVehicleDocumentSchema = createInsertSchema(vehicleDocuments).omit({
  id: true,
  userId: true,
  uploadedAt: true,
});

export type InsertVehicleDocument = z.infer<typeof insertVehicleDocumentSchema>;
export type VehicleDocument = typeof vehicleDocuments.$inferSelect;

// Predictive Maintenance Predictions table
export const predictiveMaintenancePredictions = pgTable("predictive_maintenance_predictions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
  componentName: varchar("component_name", { length: 200 }).notNull(),
  failureRiskPercent: integer("failure_risk_percent"),
  severity: varchar("severity", { length: 20 }),
  estimatedMileageRemaining: integer("estimated_mileage_remaining"),
  estimatedTimeRemaining: varchar("estimated_time_remaining", { length: 100 }),
  predictionReason: text("prediction_reason"),
  costEstimateCents: integer("cost_estimate_cents"),
  relatedComponents: text("related_components").array(),
  isOemRecommended: integer("is_oem_recommended"),
  confidenceScore: integer("confidence_score"),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_predictions_user_id").on(table.userId),
  index("idx_predictions_vehicle_id").on(table.vehicleId),
  index("idx_predictions_severity").on(table.severity),
]);

export const insertPredictiveMaintenancePredictionSchema = createInsertSchema(predictiveMaintenancePredictions).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertPredictiveMaintenancePrediction = z.infer<typeof insertPredictiveMaintenancePredictionSchema>;
export type PredictiveMaintenancePrediction = typeof predictiveMaintenancePredictions.$inferSelect;

// System Health Scores table
export const systemHealthScores = pgTable("system_health_scores", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
  systemName: varchar("system_name", { length: 100 }),
  healthScore: integer("health_score"),
  baseline: integer("baseline"),
  issues: jsonb("issues"),
  recommendations: text("recommendations").array(),
  lastAssessedAt: timestamp("last_assessed_at"),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_system_health_user_id").on(table.userId),
  index("idx_system_health_vehicle_id").on(table.vehicleId),
  { unique: true, columns: [table.vehicleId, table.systemName] },
]);

export const insertSystemHealthScoreSchema = createInsertSchema(systemHealthScores).omit({
  id: true,
  userId: true,
  updatedAt: true,
  createdAt: true,
});

export type InsertSystemHealthScore = z.infer<typeof insertSystemHealthScoreSchema>;
export type SystemHealthScore = typeof systemHealthScores.$inferSelect;

// Maintenance Forecasts table
export const maintenanceForecasts = pgTable("maintenance_forecasts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
  serviceName: varchar("service_name", { length: 200 }),
  forecastMileage: integer("forecast_mileage"),
  timing: varchar("timing", { length: 100 }),
  severity: varchar("severity", { length: 20 }),
  estimatedCostCents: integer("estimated_cost_cents"),
  isOemInterval: integer("is_oem_interval"),
  forecastPeriod: varchar("forecast_period", { length: 100 }),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_forecasts_user_id").on(table.userId),
  index("idx_forecasts_vehicle_id").on(table.vehicleId),
]);

export const insertMaintenanceForecastSchema = createInsertSchema(maintenanceForecasts).omit({
  id: true,
  userId: true,
  createdAt: true,
});

export type InsertMaintenanceForecast = z.infer<typeof insertMaintenanceForecastSchema>;
export type MaintenanceForecast = typeof maintenanceForecasts.$inferSelect;

// Predictive Analytics table
export const predictiveAnalytics = pgTable("predictive_analytics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
  drivingBehaviorAnalysis: jsonb("driving_behavior_analysis"),
  wearPatterns: jsonb("wear_patterns"),
  fuelEfficiencyTrends: jsonb("fuel_efficiency_trends"),
  knownWeakPoints: text("known_weak_points"),
  anomaliesDetected: jsonb("anomalies_detected"),
  recommendedActions: text("recommended_actions").array(),
  summaryInsight: text("summary_insight"),
  performanceFlags: text("performance_flags").array(),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_analytics_user_id").on(table.userId),
  index("idx_analytics_vehicle_id").on(table.vehicleId),
  { unique: true, columns: [table.vehicleId] },
]);

export const insertPredictiveAnalyticsSchema = createInsertSchema(predictiveAnalytics).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertPredictiveAnalytics = z.infer<typeof insertPredictiveAnalyticsSchema>;
export type PredictiveAnalytics = typeof predictiveAnalytics.$inferSelect;

// User Vizos table (user-generated content)
export const userVizos = pgTable("user_vizos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  mediaUrl: text("media_url"),
  mediaType: varchar("media_type"),
  thumbnailUrl: text("thumbnail_url"),
  viewCount: integer("view_count").default(0),
  likeCount: integer("like_count").default(0),
  isPublic: integer("is_public").default(1),
  musicTrack: varchar("music_track"),
  musicArtist: varchar("music_artist"),
  spotifyTrackId: varchar("spotify_track_id"),
  spotifyTrackName: varchar("spotify_track_name"),
  spotifyArtistNames: text("spotify_artist_names").array(),
  spotifyPreviewUrl: text("spotify_preview_url"),
  spotifyExternalUrl: text("spotify_external_url"),
  spotifyAlbumArt: text("spotify_album_art"),
  vehicleId: varchar("vehicle_id"),
  listingId: varchar("listing_id").references(() => carListings.id, { onDelete: "set null" }),
  location: varchar("location"),
  clipMods: jsonb("clip_mods"),
  carListing: jsonb("car_listing"),
  hashtags: text("hashtags").array(),
  tags: text("tags").array(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_user_vizos_user_id").on(table.userId),
  index("idx_user_vizos_created_at").on(table.createdAt),
  index("idx_user_vizos_view_count").on(table.viewCount),
  index("idx_user_vizos_listing_id").on(table.listingId),
]);

export const insertUserVizoSchema = createInsertSchema(userVizos).omit({
  id: true,
  userId: true,
  viewCount: true,
  likeCount: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  listingId: z.string().optional(),
  carListing: z.object({
    price: z.number().positive().optional(),
    negotiable: z.boolean().optional(),
    photos: z.array(z.string()).optional(),
    condition: z.enum(["excellent", "good", "fair"]).optional(),
    mileage: z.number().int().nonnegative().optional(),
    vin: z.string().max(17).optional(),
    description: z.string().max(2000).optional(),
    city: z.string().max(100).optional(),
    state: z.string().max(100).optional(),
  }).optional(),
  hashtags: z.array(z.string()).optional(),
});

export type InsertUserVizo = z.infer<typeof insertUserVizoSchema>;
export type UserVizo = typeof userVizos.$inferSelect;

// Vizo Likes junction table
export const vizoLikes = pgTable("vizo_likes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vizoId: varchar("vizo_id").notNull().references(() => userVizos.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  uniqueIndex("idx_vizo_like_unique").on(table.vizoId, table.userId),
  index("idx_vizo_likes_user_id").on(table.userId),
]);

export type VizoLike = typeof vizoLikes.$inferSelect;

// User Follows table - for Vizo friend discovery
export const userFollows = pgTable("user_follows", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  followerId: varchar("follower_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  followingId: varchar("following_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  uniqueIndex("idx_user_follow_unique").on(table.followerId, table.followingId),
  index("idx_user_follows_follower_id").on(table.followerId),
  index("idx_user_follows_following_id").on(table.followingId),
]);

export type UserFollow = typeof userFollows.$inferSelect;

// Friend Requests table - for managing follow/friend requests
export const friendRequests = pgTable("friend_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  senderId: varchar("sender_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  receiverId: varchar("receiver_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  status: varchar("status", { length: 20 }).default("pending").notNull(), // pending, accepted, rejected
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  uniqueIndex("idx_friend_request_unique").on(table.senderId, table.receiverId),
  index("idx_friend_requests_receiver_id").on(table.receiverId),
  index("idx_friend_requests_sender_id").on(table.senderId),
]);

export type FriendRequest = typeof friendRequests.$inferSelect;
export const insertFriendRequestSchema = createInsertSchema(friendRequests).omit({
  id: true,
  createdAt: true,
});
export type InsertFriendRequest = z.infer<typeof insertFriendRequestSchema>;

// Vizo Conversations table - separate from mechanic messages
export const vizoConversations = pgTable("vizo_conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  user1Id: varchar("user1_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  user2Id: varchar("user2_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  lastMessageAt: timestamp("last_message_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  uniqueIndex("idx_vizo_conv_unique").on(table.user1Id, table.user2Id),
  index("idx_vizo_conv_user1_id").on(table.user1Id),
  index("idx_vizo_conv_user2_id").on(table.user2Id),
]);

export type VizoConversation = typeof vizoConversations.$inferSelect;

// Vizo Messages table - separate from mechanic messages
export const vizoMessages = pgTable("vizo_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  conversationId: varchar("conversation_id").notNull().references(() => vizoConversations.id, { onDelete: "cascade" }),
  senderId: varchar("sender_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  type: varchar("type", { length: 20 }).default("text").notNull(), // text, image
  channel: varchar("channel", { length: 20 }).default("vizo").notNull(), // ALWAYS "vizo" for this table
  imageUrl: varchar("image_url", { length: 500 }),
  isRead: integer("is_read").default(0).notNull(),
  status: varchar("status", { length: 20 }).default("sent").notNull(), // sent, delivered, read
  delivered: integer("delivered").default(0).notNull(),
  read: integer("read").default(0).notNull(),
  readAt: timestamp("read_at"),
  deliveredAt: timestamp("delivered_at"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_vizo_messages_conversation_id").on(table.conversationId),
  index("idx_vizo_messages_sender_id").on(table.senderId),
  index("idx_vizo_messages_is_read").on(table.isRead),
  index("idx_vizo_messages_status").on(table.status),
  index("idx_vizo_messages_channel").on(table.channel),
]);

// Mechanics table
export const mechanics: any = pgTable("mechanics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references((): any => users.id, { onDelete: "cascade" }),
  businessName: varchar("business_name", { length: 200 }).notNull(),
  address: varchar("address", { length: 300 }).notNull(),
  city: varchar("city", { length: 100 }),
  state: varchar("state", { length: 50 }),
  zipcode: varchar("zipcode", { length: 20 }),
  latitude: varchar("latitude"),
  longitude: varchar("longitude"),
  phone: varchar("phone", { length: 20 }),
  website: text("website"),
  description: text("description"),
  photos: text("photos").array(),
  services: text("services").array(),
  specializations: text("specializations").array(),
  certifications: text("certifications").array(),
  yearsInBusiness: integer("years_in_business"),
  specialDealTitle: text("special_deal_title"),
  specialDealDescription: text("special_deal_description"),
  isNegotiable: integer("is_negotiable").default(0),
  negotiationNotes: text("negotiation_notes"),
  servicesDetail: jsonb("services_detail"),
  rating: varchar("rating"),
  reviewCount: integer("review_count").default(0),
  isVerified: integer("is_verified").default(0).notNull(),
  subscriptionTier: varchar("subscription_tier", { length: 20 }).default("free").notNull(),
  leadNotificationsEnabled: integer("lead_notifications_enabled").default(1).notNull(),
  messagingPriority: integer("messaging_priority").default(0).notNull(),
  subscribedAt: timestamp("subscribed_at"),
  subscriptionExpiresAt: timestamp("subscription_expires_at"),
  leadsReceived: integer("leads_received").default(0),
  totalRevenue: integer("total_revenue").default(0),
  status: varchar("status", { length: 20 }).default("active").notNull(),
  bookingsRequested: integer("bookings_requested").default(0),
  messagesReceived: integer("messages_received").default(0),
  logoUrl: varchar("logo_url", { length: 500 }),
  bannerUrl: varchar("banner_url", { length: 500 }),
  serviceCategories: text("service_categories").array(),
  servicesOfferedCount: integer("services_offered_count").default(0),
  views: integer("views").default(0),
  coverImageUrl: varchar("cover_image_url", { length: 500 }),
  gallery: text("gallery").array().default([]),
  tags: text("tags").array().default(["Brakes", "Oil Change", "Suspension", "Diagnostics"]),
  distance: varchar("distance", { length: 50 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_mechanics_user_id").on(table.userId),
  index("idx_mechanics_location").on(table.latitude, table.longitude),
  index("idx_mechanics_rating").on(table.rating),
  index("idx_mechanics_verified").on(table.isVerified),
  index("idx_mechanics_tier").on(table.subscriptionTier),
]);

export const mechanicsRelations = relations(mechanics, ({ one, many }) => ({
  user: one(users, {
    fields: [mechanics.userId],
    references: [users.id],
  }),
  reviews: many(mechanicReviews),
}));

// Mechanic Reviews table
export const mechanicReviews = pgTable("mechanic_reviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  mechanicId: varchar("mechanic_id").notNull().references(() => mechanics.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  rating: integer("rating").notNull(), // 1-5
  reviewText: text("review_text").notNull(),
  reviewImages: text("review_images").array().default([]),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_mechanic_reviews_mechanic_id").on(table.mechanicId),
  index("idx_mechanic_reviews_user_id").on(table.userId),
  index("idx_mechanic_reviews_created_at").on(table.createdAt),
]);

export const mechanicReviewsRelations = relations(mechanicReviews, ({ one }) => ({
  mechanic: one(mechanics, {
    fields: [mechanicReviews.mechanicId],
    references: [mechanics.id],
  }),
  user: one(users, {
    fields: [mechanicReviews.userId],
    references: [users.id],
  }),
}));

export const insertMechanicReviewSchema = createInsertSchema(mechanicReviews).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  rating: z.number().int().min(1).max(5),
  reviewText: z.string().min(5).max(5000),
  reviewImages: z.array(z.string()).optional(),
  mechanicId: z.string(),
  userId: z.string(),
});

export type InsertMechanicReview = z.infer<typeof insertMechanicReviewSchema>;
export type MechanicReview = typeof mechanicReviews.$inferSelect;

export const businessSettingsSchema = z.object({
  businessName: z.string().min(1).max(200),
  ownerName: z.string().max(200).optional(),
  phone: z.string().max(20).optional().or(z.literal("")),
  businessEmail: z.string().email().max(200).optional().or(z.literal("")),
  address: z.string().max(300).optional(),
  website: z.string().url().optional().or(z.literal("")).nullable(),
  logoUrl: z.string().max(500).optional(),
  bannerUrl: z.string().max(500).optional(),
  defaultServiceDuration: z.number().int().min(15).max(480).default(60),
  appointmentBufferTime: z.enum(["15", "30", "60"]).default("30"),
  maxDailyBookings: z.number().int().min(1).max(100).default(10),
  sameDayBookingsEnabled: z.boolean().default(true),
  autoConfirmationEnabled: z.boolean().default(false),
  timezone: z.string().default("America/New_York"),
  notificationPreferences: z.object({
    sms: z.boolean().default(true),
    email: z.boolean().default(true),
    push: z.boolean().default(true),
  }).optional(),
  stripeAccountId: z.string().max(200).optional(),
  invoiceAutomationEnabled: z.boolean().default(false),
});

export type BusinessSettings = z.infer<typeof businessSettingsSchema>;

export const insertMechanicsSchema = createInsertSchema(mechanics).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
  isVerified: true,
  subscriptionTier: true,
  leadNotificationsEnabled: true,
  messagingPriority: true,
  subscribedAt: true,
  subscriptionExpiresAt: true,
  leadsReceived: true,
  totalRevenue: true,
  status: true,
  rating: true, // Backend manages rating
  reviewCount: true, // Backend manages review count
  bookingsRequested: true, // Backend manages this
  messagesReceived: true, // Backend manages this
  views: true, // Backend manages this
}).extend({
  businessName: z.string().min(1).max(200).optional().or(z.literal("")),
  address: z.string().min(1).max(300).optional().or(z.literal("")),
  city: z.string().max(100).optional(),
  state: z.string().max(50).optional(),
  zipcode: z.string().max(20).optional(),
  phone: z.string().max(20).optional().or(z.literal("")),
  website: z.union([z.string().url(), z.literal("")]).optional(),
  description: z.string().max(5000).optional(),
  photos: z.array(z.string()).default([]),
  services: z.array(z.string()).min(1), // Allow multiple services
  servicesDetail: z.array(z.object({
    name: z.string(),
    category: z.string(),
    minPrice: z.number(),
    maxPrice: z.number(),
    minHours: z.number(),
    maxHours: z.number(),
    enabled: z.boolean().default(true),
  })).optional(),
  specializations: z.array(z.string()).optional(),
  latitude: z.string().optional().or(z.literal("")),
  longitude: z.string().optional().or(z.literal("")),
  yearsInBusiness: z.number().int().optional(),
  specialDealTitle: z.string().max(150).optional(),
  specialDealDescription: z.string().max(500).optional(),
  isNegotiable: z.boolean().optional(),
  negotiationNotes: z.string().max(500).optional(),
  certifications: z.array(z.string()).optional(),
});

export const updateMechanicsSubscriptionSchema = z.object({
  subscriptionTier: z.enum(["free", "pro", "premium"]),
  leadNotificationsEnabled: z.boolean().optional(),
  messagingPriority: z.boolean().optional(),
  subscribedAt: z.date().optional(),
  subscriptionExpiresAt: z.date().optional(),
});

export type InsertMechanics = z.infer<typeof insertMechanicsSchema>;
export type Mechanics = typeof mechanics.$inferSelect;

// Service Requests table
export const serviceRequests = pgTable("service_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  mechanicId: varchar("mechanic_id").references(() => mechanics.id, { onDelete: "set null" }),
  vehicleId: varchar("vehicle_id").references(() => vehicles.id, { onDelete: "set null" }),
  serviceType: varchar("service_type", { length: 100 }).notNull(),
  description: text("description"),
  status: varchar("status", { length: 20 }).default("pending"), // pending, accepted, rejected, completed
  requestedDate: timestamp("requested_date"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertServiceRequestSchema = createInsertSchema(serviceRequests).omit({
  id: true,
  createdAt: true,
});

export type InsertServiceRequest = z.infer<typeof insertServiceRequestSchema>;
export type ServiceRequest = typeof serviceRequests.$inferSelect;

// User Preferences table
export const userPreferences = pgTable("user_preferences", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  theme: varchar("theme", { length: 20 }).default("dark"), // dark, light, auto
  language: varchar("language", { length: 10 }).default("en"),
  notificationsEnabled: boolean("notifications_enabled").default(true),
  emailNotifications: boolean("email_notifications").default(true),
});

export const insertUserPreferencesSchema = createInsertSchema(userPreferences).omit({
  id: true,
});

export type InsertUserPreferences = z.infer<typeof insertUserPreferencesSchema>;
export type UserPreferences = typeof userPreferences.$inferSelect;

// Service Bookings table
export const serviceBookings = pgTable("service_bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  mechanicId: varchar("mechanic_id").notNull().references(() => mechanics.id, { onDelete: "cascade" }),
  vehicleId: varchar("vehicle_id").references(() => vehicles.id, { onDelete: "set null" }),
  serviceType: varchar("service_type", { length: 100 }).notNull(),
  scheduledDate: timestamp("scheduled_date").notNull(),
  status: varchar("status", { length: 20 }).default("pending"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertServiceBookingSchema = createInsertSchema(serviceBookings).omit({
  id: true,
  createdAt: true,
});

export type InsertServiceBooking = z.infer<typeof insertServiceBookingSchema>;
export type ServiceBooking = typeof serviceBookings.$inferSelect;

// Mechanic Messages table
export const mechanicMessages = pgTable("mechanic_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  mechanicId: varchar("mechanic_id").notNull().references(() => mechanics.id, { onDelete: "cascade" }),
  message: text("message").notNull(),
  senderType: varchar("sender_type", { length: 20 }).default("user"), // user or mechanic
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertMechanicMessageSchema = createInsertSchema(mechanicMessages).omit({
  id: true,
  createdAt: true,
});

export type InsertMechanicMessage = z.infer<typeof insertMechanicMessageSchema>;
export type MechanicMessage = typeof mechanicMessages.$inferSelect;

// Work Jobs table
export const workJobs = pgTable("work_jobs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  mechanicId: varchar("mechanic_id").notNull().references(() => mechanics.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  vehicleId: varchar("vehicle_id").references(() => vehicles.id, { onDelete: "set null" }),
  jobType: varchar("job_type", { length: 100 }).notNull(),
  status: varchar("status", { length: 20 }).default("open"), // open, in-progress, completed
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertWorkJobSchema = createInsertSchema(workJobs).omit({
  id: true,
  createdAt: true,
});

export type InsertWorkJob = z.infer<typeof insertWorkJobSchema>;
export type WorkJob = typeof workJobs.$inferSelect;

// Bookings table
export const bookings = pgTable("bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  mechanicId: varchar("mechanic_id").notNull().references(() => mechanics.id, { onDelete: "cascade" }),
  vehicleId: varchar("vehicle_id").references(() => vehicles.id, { onDelete: "set null" }),
  conversationId: varchar("conversation_id").references(() => chatConversations.id, { onDelete: "set null" }),
  serviceNeeded: varchar("service_needed", { length: 255 }).notNull(),
  additionalDetails: text("additional_details"),
  preferredDate: timestamp("preferred_date"),
  status: varchar("status", { length: 20 }).default("pending").notNull(), // pending, confirmed, completed, canceled
  canceledAt: timestamp("canceled_at"),
  canceledBy: varchar("canceled_by", { length: 20 }), // "customer" or "mechanic"
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_bookings_user_id").on(table.userId),
  index("idx_bookings_mechanic_id").on(table.mechanicId),
  index("idx_bookings_conversation_id").on(table.conversationId),
  index("idx_bookings_preferred_date").on(table.preferredDate),
  index("idx_bookings_status").on(table.status),
]);

export const insertBookingSchema = createInsertSchema(bookings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Booking = typeof bookings.$inferSelect;

// Scheduled Maintenance Events table - calendar events linked to bookings
export const scheduledMaintenanceEvents = pgTable("scheduled_maintenance_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bookingId: varchar("booking_id").references(() => bookings.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
  mechanicId: varchar("mechanic_id").references(() => mechanics.id, { onDelete: "set null" }),
  serviceTitle: varchar("service_title", { length: 200 }).notNull(),
  mechanicShopName: varchar("mechanic_shop_name", { length: 200 }),
  shopAddress: text("shop_address"),
  notes: text("notes"),
  scheduledStartTime: timestamp("scheduled_start_time").notNull(),
  scheduledEndTime: timestamp("scheduled_end_time"),
  status: varchar("status", { length: 20 }).default("tentative").notNull(), // tentative, confirmed, completed, cancelled
  reminder24hAt: timestamp("reminder_24h_at"),
  reminder2hAt: timestamp("reminder_2h_at"),
  reminder24hSent: integer("reminder_24h_sent").default(0).notNull(),
  reminder2hSent: integer("reminder_2h_sent").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_scheduled_events_booking_id").on(table.bookingId),
  index("idx_scheduled_events_user_id").on(table.userId),
  index("idx_scheduled_events_vehicle_id").on(table.vehicleId),
  index("idx_scheduled_events_status").on(table.status),
  index("idx_scheduled_events_scheduled_time").on(table.scheduledStartTime),
]);

export const scheduledMaintenanceEventsRelations = relations(scheduledMaintenanceEvents, ({ one }) => ({
  booking: one(bookings, { fields: [scheduledMaintenanceEvents.bookingId], references: [bookings.id] }),
  user: one(users, { fields: [scheduledMaintenanceEvents.userId], references: [users.id] }),
  vehicle: one(vehicles, { fields: [scheduledMaintenanceEvents.vehicleId], references: [vehicles.id] }),
  mech: one(mechanics, { fields: [scheduledMaintenanceEvents.mechanicId], references: [mechanics.id] }),
}));

export const insertScheduledMaintenanceEventSchema = createInsertSchema(scheduledMaintenanceEvents).omit({
  id: true,
  reminder24hSent: true,
  reminder2hSent: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertScheduledMaintenanceEvent = z.infer<typeof insertScheduledMaintenanceEventSchema>;
export type ScheduledMaintenanceEvent = typeof scheduledMaintenanceEvents.$inferSelect;

// Chat Conversations table - tracks chat threads between users and mechanics
export const chatConversations = pgTable("chat_conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  mechanicId: varchar("mechanic_id").notNull().references(() => mechanics.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  bookingId: varchar("booking_id").references(() => bookings.id, { onDelete: "set null" }),
  lastMessageAt: timestamp("last_message_at").defaultNow(),
  lastReadAt: timestamp("last_read_at"),
  hasUnreadBookingConfirmation: boolean("has_unread_booking_confirmation").default(false),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  // UNIQUE CONSTRAINT: ONE conversation per user-mechanic pair (prevents duplicates)
  uniqueIndex("idx_chat_conversations_user_mechanic_unique").on(table.userId, table.mechanicId),
  index("idx_chat_conversations_mechanic_id").on(table.mechanicId),
  index("idx_chat_conversations_user_id").on(table.userId),
  index("idx_chat_conversations_last_message").on(table.lastMessageAt),
]);

export const chatConversationsRelations = relations(chatConversations, ({ one, many }) => ({
  mechanic: one(mechanics, { fields: [chatConversations.mechanicId], references: [mechanics.id] }),
  user: one(users, { fields: [chatConversations.userId], references: [users.id] }),
  booking: one(bookings, { fields: [chatConversations.bookingId], references: [bookings.id] }),
  messages: many(chatMessages),
}));

// Chat Messages table - individual messages in conversations
export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  conversationId: varchar("conversation_id").notNull().references(() => chatConversations.id, { onDelete: "cascade" }),
  senderId: varchar("sender_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  receiverId: varchar("receiver_id"),
  content: text("content").notNull(),
  type: varchar("type", { length: 20 }).default("text").notNull(), // text, image, system, booking_receipt
  channel: varchar("channel", { length: 20 }).default("mechanic").notNull(), // ALWAYS "mechanic" for this table
  senderRole: varchar("sender_role", { length: 20 }).default("client"), // customer or mechanic
  receiverRole: varchar("receiver_role", { length: 20 }).default("mechanic"), // customer or mechanic
  imageUrl: varchar("image_url", { length: 500 }),
  isRead: integer("is_read").default(0).notNull(),
  status: varchar("status", { length: 20 }).default("sent").notNull(), // sent, delivered, read
  delivered: integer("delivered").default(0).notNull(),
  read: integer("read").default(0).notNull(),
  readAt: timestamp("read_at"),
  deliveredAt: timestamp("delivered_at"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_chat_messages_conversation_id").on(table.conversationId),
  index("idx_chat_messages_sender_id").on(table.senderId),
  index("idx_chat_messages_receiver_id").on(table.receiverId),
  index("idx_chat_messages_created_at").on(table.createdAt),
  index("idx_chat_messages_is_read").on(table.isRead),
  index("idx_chat_messages_status").on(table.status),
  index("idx_chat_messages_channel").on(table.channel),
  index("idx_chat_messages_sender_role").on(table.senderRole),
  index("idx_chat_messages_receiver_role").on(table.receiverRole),
]);

export const chatMessagesRelations = relations(chatMessages, ({ one }) => ({
  conversation: one(chatConversations, { fields: [chatMessages.conversationId], references: [chatConversations.id] }),
  sender: one(users, { fields: [chatMessages.senderId], references: [users.id] }),
}));

// AI Tool Responses table - stores AI tool history and responses
export const aiToolResponses = pgTable("ai_tool_responses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  mechanicId: varchar("mechanic_id").notNull().references(() => mechanics.id, { onDelete: "cascade" }),
  toolType: varchar("tool_type", { length: 50 }).notNull(), // quote, diagnostics, messenger, recommendations, parts, photo, estimator
  input: text("input").notNull(),
  response: text("response").notNull(),
  metadata: jsonb("metadata"), // Store tool-specific data like photos, estimates, etc
  savedAs: varchar("saved_as", { length: 50 }), // quote, estimate, note, etc
  linkedItemId: varchar("linked_item_id", { length: 100 }), // Link to booking, invoice, etc
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_ai_tool_responses_mechanic_id").on(table.mechanicId),
  index("idx_ai_tool_responses_tool_type").on(table.toolType),
  index("idx_ai_tool_responses_created_at").on(table.createdAt),
]);

export const insertAIToolResponseSchema = createInsertSchema(aiToolResponses).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertAIToolResponse = z.infer<typeof insertAIToolResponseSchema>;
export type AIToolResponse = typeof aiToolResponses.$inferSelect;

export const insertChatConversationSchema = createInsertSchema(chatConversations).omit({
  id: true,
  lastMessageAt: true,
  createdAt: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  isRead: true,
  status: true,
  delivered: true,
  read: true,
  readAt: true,
  deliveredAt: true,
  createdAt: true,
}).extend({
  type: z.enum(["text", "image", "system"]).default("text"),
  imageUrl: z.string().url().optional(),
});

export const insertVizoConversationSchema = createInsertSchema(vizoConversations).omit({
  id: true,
  lastMessageAt: true,
  createdAt: true,
});

export const insertVizoMessageSchema = createInsertSchema(vizoMessages).omit({
  id: true,
  isRead: true,
  status: true,
  delivered: true,
  read: true,
  readAt: true,
  deliveredAt: true,
  createdAt: true,
}).extend({
  type: z.enum(["text", "image"]).default("text"),
  imageUrl: z.string().url().optional(),
});

export type InsertChatConversation = z.infer<typeof insertChatConversationSchema>;
export type ChatConversation = typeof chatConversations.$inferSelect;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertVizoConversation = z.infer<typeof insertVizoConversationSchema>;
export type InsertVizoMessage = z.infer<typeof insertVizoMessageSchema>;

// Maintenance Categories
export const MAINTENANCE_CATEGORIES = [
  "Brakes",
  "Engine",
  "Steering",
  "Transmission",
  "Cooling",
  "Exhaust",
  "Suspension",
  "Electrical",
  "Fuel",
  "Tires",
  "Battery",
  "Air Filters",
];

// Service Pricing table for mechanic shops
export const servicePricing = pgTable("service_pricing", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  mechanicId: varchar("mechanic_id").notNull().references(() => mechanics.id, { onDelete: "cascade" }),
  serviceName: varchar("service_name", { length: 100 }).notNull(),
  category: varchar("category", { length: 50 }).notNull(),
  description: text("description"),
  baseLaborRate: integer("base_labor_rate").notNull(), // in cents
  estimatedLaborHours: text("estimated_labor_hours").notNull(), // e.g., "0.5-1.0"
  estimatedPartsCost: integer("estimated_parts_cost"), // in cents
  minPrice: integer("min_price").notNull(), // in cents
  maxPrice: integer("max_price").notNull(), // in cents
  recommendedPrice: integer("recommended_price").notNull(), // in cents
  profitMargin: integer("profit_margin").default(20).notNull(), // percentage 0-100
  isActive: integer("is_active").default(1).notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_service_pricing_mechanic_id").on(table.mechanicId),
  index("idx_service_pricing_category").on(table.category),
]);

export const insertServicePricingSchema = createInsertSchema(servicePricing).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertServicePricing = z.infer<typeof insertServicePricingSchema>;
export type ServicePricing = typeof servicePricing.$inferSelect;

// Service Categories with icons
export const SERVICE_CATEGORIES = [
  { id: "engine", name: "Engine", icon: "Zap", color: "text-orange-500" },
  { id: "brakes", name: "Brakes", icon: "Shield", color: "text-red-500" },
  { id: "suspension", name: "Suspension", icon: "Gauge", color: "text-blue-500" },
  { id: "maintenance", name: "Maintenance", icon: "Wrench", color: "text-green-500" },
  { id: "ac_heating", name: "AC & Heating", icon: "Wind", color: "text-cyan-500" },
  { id: "electrical", name: "Electrical", icon: "Zap", color: "text-yellow-500" },
  { id: "tires", name: "Tires", icon: "Circle", color: "text-gray-500" },
  { id: "exhaust", name: "Exhaust", icon: "Smoke", color: "text-purple-500" },
];

export const PREDEFINED_SERVICE_ITEMS = [
  // ENGINE
  { categoryId: "engine", name: "Engine Diagnostics", laborHours: 1.0, suggestedPrice: 10000 },
  { categoryId: "engine", name: "Spark Plugs", laborHours: 1.5, suggestedPrice: 15000 },
  { categoryId: "engine", name: "Coil Packs", laborHours: 1.0, suggestedPrice: 12000 },
  { categoryId: "engine", name: "Air Filter", laborHours: 0.5, suggestedPrice: 5000 },
  // BRAKES
  { categoryId: "brakes", name: "Brake Pads", laborHours: 1.5, suggestedPrice: 15000 },
  { categoryId: "brakes", name: "Rotors", laborHours: 2.0, suggestedPrice: 20000 },
  { categoryId: "brakes", name: "Brake Fluid Flush", laborHours: 1.0, suggestedPrice: 10000 },
  // SUSPENSION
  { categoryId: "suspension", name: "Struts", laborHours: 2.5, suggestedPrice: 25000 },
  { categoryId: "suspension", name: "Shocks", laborHours: 2.0, suggestedPrice: 20000 },
  { categoryId: "suspension", name: "Bearings", laborHours: 1.5, suggestedPrice: 15000 },
  { categoryId: "suspension", name: "Control Arms", laborHours: 1.5, suggestedPrice: 15000 },
  // MAINTENANCE
  { categoryId: "maintenance", name: "Oil Change", laborHours: 0.5, suggestedPrice: 5000 },
  { categoryId: "maintenance", name: "Coolant Flush", laborHours: 1.0, suggestedPrice: 10000 },
  { categoryId: "maintenance", name: "Transmission Fluid", laborHours: 1.5, suggestedPrice: 15000 },
  // AC & HEATING
  { categoryId: "ac_heating", name: "AC Recharge", laborHours: 1.0, suggestedPrice: 10000 },
  { categoryId: "ac_heating", name: "Compressor", laborHours: 3.0, suggestedPrice: 30000 },
  { categoryId: "ac_heating", name: "Cabin Filter", laborHours: 0.5, suggestedPrice: 5000 },
  // ELECTRICAL
  { categoryId: "electrical", name: "Alternator", laborHours: 2.0, suggestedPrice: 20000 },
  { categoryId: "electrical", name: "Starter", laborHours: 1.5, suggestedPrice: 15000 },
  { categoryId: "electrical", name: "Battery", laborHours: 0.5, suggestedPrice: 5000 },
  // TIRES
  { categoryId: "tires", name: "Tire Mount/Balance", laborHours: 1.0, suggestedPrice: 10000 },
  { categoryId: "tires", name: "Alignment", laborHours: 1.0, suggestedPrice: 10000 },
  // EXHAUST
  { categoryId: "exhaust", name: "Muffler", laborHours: 1.5, suggestedPrice: 15000 },
  { categoryId: "exhaust", name: "Catalytic Converter", laborHours: 2.5, suggestedPrice: 25000 },
];

// Predefined services catalog (in-memory registry) - with market-accurate pricing
export const PREDEFINED_SERVICES = [
  // General Maintenance
  { name: "Oil Change", category: "General Maintenance", description: "Oil and filter replacement (Full Synthetic)", laborHoursMin: 0.3, laborHoursMax: 0.5, priceMin: 65, priceMax: 120 },
  { name: "Tire Rotation", category: "General Maintenance", description: "Rotate and balance tires", laborHoursMin: 0.3, laborHoursMax: 0.5, priceMin: 25, priceMax: 50 },
  { name: "Wheel Alignment", category: "General Maintenance", description: "Two/four-wheel alignment service", laborHoursMin: 1.0, laborHoursMax: 1.2, priceMin: 90, priceMax: 180 },
  { name: "Brake Pad Replacement", category: "General Maintenance", description: "Front or rear brake pad replacement (per axle)", laborHoursMin: 1.0, laborHoursMax: 1.5, priceMin: 150, priceMax: 300 },
  { name: "Brake Rotor + Pad Replacement", category: "General Maintenance", description: "Complete brake system service (per axle)", laborHoursMin: 1.5, laborHoursMax: 2.5, priceMin: 250, priceMax: 550 },
  { name: "Battery Replacement", category: "General Maintenance", description: "Car battery replacement", laborHoursMin: 0.5, laborHoursMax: 0.8, priceMin: 100, priceMax: 200 },
  { name: "Cabin Air Filter Replacement", category: "General Maintenance", description: "Replace cabin air filter", laborHoursMin: 0.2, laborHoursMax: 0.3, priceMin: 40, priceMax: 90 },
  { name: "Engine Air Filter Replacement", category: "General Maintenance", description: "Replace engine air filter", laborHoursMin: 0.2, laborHoursMax: 0.3, priceMin: 25, priceMax: 60 },
  { name: "Tire Mount & Balance", category: "General Maintenance", description: "Mount and balance four tires", laborHoursMin: 1.0, laborHoursMax: 1.5, priceMin: 80, priceMax: 200 },
  { name: "Smog Check", category: "General Maintenance", description: "Emissions testing (Standard or STAR-certified)", laborHoursMin: 0.3, laborHoursMax: 0.5, priceMin: 45, priceMax: 120 },
  { name: "Spark Plug Replacement", category: "General Maintenance", description: "Replace spark plugs", laborHoursMin: 1.0, laborHoursMax: 1.5, priceMin: 100, priceMax: 250 },
  { name: "Coolant Flush", category: "General Maintenance", description: "System coolant flush and refill", laborHoursMin: 1.0, laborHoursMax: 1.5, priceMin: 75, priceMax: 150 },
  { name: "Transmission Fluid Service", category: "General Maintenance", description: "Transmission fluid change", laborHoursMin: 1.5, laborHoursMax: 2.0, priceMin: 100, priceMax: 250 },
  { name: "Brake Fluid Flush", category: "General Maintenance", description: "Brake fluid system flush", laborHoursMin: 1.0, laborHoursMax: 1.5, priceMin: 75, priceMax: 150 },
  // Advanced Diagnostics
  { name: "Check Engine Light Diagnostic", category: "Advanced Diagnostics", description: "Read and diagnose warning codes", laborHoursMin: 0.8, laborHoursMax: 1.2, priceMin: 75, priceMax: 150 },
  { name: "Electrical System Diagnostic", category: "Advanced Diagnostics", description: "Diagnose electrical issues", laborHoursMin: 1.0, laborHoursMax: 2.0, priceMin: 100, priceMax: 200 },
  { name: "AC Performance Diagnostic", category: "Advanced Diagnostics", description: "Diagnose AC system issues", laborHoursMin: 0.8, laborHoursMax: 1.2, priceMin: 75, priceMax: 150 },
  // Suspension & Steering
  { name: "Shock/Strut Replacement", category: "Suspension & Steering", description: "Replace shocks or struts (per axle)", laborHoursMin: 1.5, laborHoursMax: 2.5, priceMin: 300, priceMax: 600 },
  { name: "Control Arm Replacement", category: "Suspension & Steering", description: "Replace control arm assembly", laborHoursMin: 1.5, laborHoursMax: 2.0, priceMin: 200, priceMax: 400 },
  { name: "Ball Joint Replacement", category: "Suspension & Steering", description: "Replace ball joints", laborHoursMin: 1.0, laborHoursMax: 1.5, priceMin: 150, priceMax: 300 },
  { name: "Tie Rod Replacement", category: "Suspension & Steering", description: "Replace tie rods", laborHoursMin: 1.0, laborHoursMax: 1.5, priceMin: 150, priceMax: 300 },
  { name: "Power Steering Flush", category: "Suspension & Steering", description: "Power steering fluid flush", laborHoursMin: 1.0, laborHoursMax: 1.5, priceMin: 100, priceMax: 200 },
  // Engine Work
  { name: "Serpentine Belt Replacement", category: "Engine Work", description: "Replace serpentine belt", laborHoursMin: 0.5, laborHoursMax: 1.0, priceMin: 75, priceMax: 150 },
  { name: "Timing Belt Replacement", category: "Engine Work", description: "Replace timing belt", laborHoursMin: 3.0, laborHoursMax: 5.0, priceMin: 400, priceMax: 900 },
  { name: "Water Pump Replacement", category: "Engine Work", description: "Replace water pump", laborHoursMin: 2.5, laborHoursMax: 4.0, priceMin: 300, priceMax: 600 },
  { name: "Valve Cover Gasket", category: "Engine Work", description: "Replace valve cover gasket", laborHoursMin: 1.5, laborHoursMax: 2.5, priceMin: 150, priceMax: 350 },
  // Exhaust Services
  { name: "Muffler Replacement", category: "Exhaust Services", description: "Replace muffler", laborHoursMin: 1.0, laborHoursMax: 1.5, priceMin: 150, priceMax: 350 },
  { name: "Exhaust Leak Repair", category: "Exhaust Services", description: "Repair exhaust system leaks", laborHoursMin: 1.0, laborHoursMax: 2.0, priceMin: 100, priceMax: 300 },
  // Tires & Wheels
  { name: "TPMS Sensor Replacement", category: "Tires & Wheels", description: "Replace tire pressure sensor", laborHoursMin: 0.3, laborHoursMax: 0.5, priceMin: 50, priceMax: 100 },
  // Heating & AC
  { name: "AC Recharge", category: "Heating & AC", description: "Recharge AC system refrigerant", laborHoursMin: 0.5, laborHoursMax: 1.0, priceMin: 75, priceMax: 150 },
  { name: "Heater Core Replacement", category: "Heating & AC", description: "Replace heater core", laborHoursMin: 5.0, laborHoursMax: 7.0, priceMin: 500, priceMax: 1000 },
  // Drivetrain
  { name: "CV Axle Replacement", category: "Drivetrain", description: "Replace CV axles", laborHoursMin: 1.5, laborHoursMax: 2.0, priceMin: 200, priceMax: 400 },
  { name: "Differential Service", category: "Drivetrain", description: "Differential fluid service", laborHoursMin: 1.0, laborHoursMax: 1.5, priceMin: 100, priceMax: 200 },
];

// Car Listings table for marketplace
export const carListings = pgTable("car_listings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  year: integer("year").notNull(),
  make: varchar("make", { length: 100 }).notNull(),
  model: varchar("model", { length: 100 }).notNull(),
  trim: varchar("trim", { length: 100 }),
  price: integer("price").notNull(), // in cents
  mileage: integer("mileage").notNull(),
  bodyType: varchar("body_type", { length: 50 }).notNull(), // Sedan, SUV, Truck, Coupe, EV, Other
  condition: varchar("condition", { length: 20 }).notNull(), // excellent, good, fair, needs-work
  transmission: varchar("transmission", { length: 20 }), // Auto, Manual
  drivetrain: varchar("drivetrain", { length: 20 }), // FWD, RWD, AWD
  fuelType: varchar("fuel_type", { length: 20 }), // Gas, Hybrid, EV, Diesel
  color: varchar("color", { length: 50 }),
  titleStatus: varchar("title_status", { length: 50 }), // Clean, Salvage, Rebuilt, Missing
  negotiable: boolean("negotiable").default(true),
  vin: varchar("vin", { length: 17 }),
  city: varchar("city", { length: 100 }).notNull(),
  state: varchar("state", { length: 50 }).notNull(),
  description: text("description"),
  photos: text("photos").array().default([]),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_car_listings_user_id").on(table.userId),
  index("idx_car_listings_condition").on(table.condition),
  index("idx_car_listings_price").on(table.price),
  index("idx_car_listings_year").on(table.year),
]);

export const insertCarListingSchema = createInsertSchema(carListings).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  year: z.number().int().min(1900).max(new Date().getFullYear() + 1),
  make: z.string().min(1).max(100),
  model: z.string().min(1).max(100),
  trim: z.string().max(100).optional(),
  price: z.number().int().min(0),
  mileage: z.number().int().min(0),
  bodyType: z.enum(["Sedan", "Coupe", "SUV", "Truck", "EV", "Other"]),
  condition: z.enum(["excellent", "good", "fair", "needs-work"]),
  transmission: z.enum(["Auto", "Manual"]).optional(),
  drivetrain: z.enum(["FWD", "RWD", "AWD"]).optional(),
  fuelType: z.enum(["Gas", "Hybrid", "EV", "Diesel"]).optional(),
  color: z.string().max(50).optional(),
  titleStatus: z.enum(["Clean", "Salvage", "Rebuilt", "Missing"]).optional(),
  negotiable: z.boolean().optional(),
  vin: z.string().max(17).optional(),
  city: z.string().min(1).max(100),
  state: z.string().min(1).max(50),
  description: z.string().max(2000).optional(),
  photos: z.array(z.string().url()).max(10).default([]),
});

export type InsertCarListing = z.infer<typeof insertCarListingSchema>;
export type CarListing = typeof carListings.$inferSelect;

// Seller Profile table - separate from main user profile
export const sellerProfiles = pgTable("seller_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  sellerName: varchar("seller_name", { length: 100 }).notNull(),
  sellerBio: text("seller_bio"),
  sellerPhone: varchar("seller_phone", { length: 20 }),
  overrideAvatar: varchar("override_avatar"), // Optional custom seller avatar
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_seller_profiles_user_id").on(table.userId),
]);

export const insertSellerProfileSchema = createInsertSchema(sellerProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertSellerProfile = z.infer<typeof insertSellerProfileSchema>;
export type SellerProfile = typeof sellerProfiles.$inferSelect;

// Dismissed Maintenance Items - Track dismissed overdue warnings
export const dismissedMaintenance = pgTable("dismissed_maintenance", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
  category: varchar("category", { length: 50 }).notNull(),
  partName: varchar("part_name", { length: 200 }),
  dismissedAt: timestamp("dismissed_at").defaultNow(),
  dismissedMileage: integer("dismissed_mileage"), // Mileage when dismissed
  nextServiceThreshold: integer("next_service_threshold"), // Re-trigger when this mileage is passed
}, (table) => [
  index("idx_dismissed_maintenance_vehicle").on(table.vehicleId),
  index("idx_dismissed_maintenance_user").on(table.userId),
]);

export const insertDismissedMaintenanceSchema = createInsertSchema(dismissedMaintenance).omit({
  id: true,
  dismissedAt: true,
});

export type InsertDismissedMaintenance = z.infer<typeof insertDismissedMaintenanceSchema>;
export type DismissedMaintenance = typeof dismissedMaintenance.$inferSelect;

// Vehicle Specifications table - comprehensive database for all vehicle models
export const vehicleSpecs = pgTable("vehicle_specs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  make: varchar("make", { length: 100 }).notNull(),
  model: varchar("model", { length: 100 }).notNull(),
  year: integer("year").notNull(),
  trim: varchar("trim", { length: 100 }),
  engine: varchar("engine", { length: 100 }).notNull(),
  horsepower: integer("horsepower").notNull(),
  torque: integer("torque").notNull(),
  weight_lbs: integer("weight_lbs").notNull(),
  zero_to_sixty: integer("zero_to_sixty").notNull(), // stored as milliseconds / 100 (e.g., 47 = 4.7 seconds)
  top_speed: integer("top_speed").notNull(),
  drive_type: varchar("drive_type", { length: 20 }).notNull(),
  aspiration: varchar("aspiration", { length: 50 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_vehicle_specs_make_model_year").on(table.make, table.model, table.year),
]);

export const insertVehicleSpecsSchema = createInsertSchema(vehicleSpecs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertVehicleSpecs = z.infer<typeof insertVehicleSpecsSchema>;
export type VehicleSpecs = typeof vehicleSpecs.$inferSelect;

// Notifications table - persistent notification storage
export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  senderId: varchar("sender_id").references(() => users.id, { onDelete: "set null" }),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  type: varchar("type", { length: 50 }).default("info"), // 'info', 'error', 'success', 'message', 'booking_confirmed', 'vehicle_added'
  bookingId: varchar("booking_id"),
  conversationId: varchar("conversation_id"),
  read: boolean("read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_notifications_user_id").on(table.userId),
  index("idx_notifications_read").on(table.read),
  index("idx_notifications_created_at").on(table.createdAt),
  index("idx_notifications_booking_id").on(table.bookingId),
]);

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
  read: true,
});

export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;

// Saved Reels table - users can bookmark/save favorite Vizo reels
export const savedReels = pgTable("saved_reels", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  vizoId: varchar("vizo_id").notNull().references(() => userVizos.id, { onDelete: "cascade" }),
  savedAt: timestamp("saved_at").defaultNow(),
}, (table) => [
  index("idx_saved_reels_user_id").on(table.userId),
  index("idx_saved_reels_vizo_id").on(table.vizoId),
  { unique: true, columns: [table.userId, table.vizoId] }, // Prevent duplicate saves
]);

export const insertSavedReelSchema = createInsertSchema(savedReels).omit({
  id: true,
  savedAt: true,
});

export type InsertSavedReel = z.infer<typeof insertSavedReelSchema>;
export type SavedReel = typeof savedReels.$inferSelect;

// Vehicle Browsing History table - track which vehicles users view
export const vehicleBrowsingHistory = pgTable("vehicle_browsing_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
  viewCount: integer("view_count").default(1).notNull(),
  lastViewedAt: timestamp("last_viewed_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_browsing_history_user_id").on(table.userId),
  index("idx_browsing_history_vehicle_id").on(table.vehicleId),
  index("idx_browsing_history_last_viewed").on(table.lastViewedAt),
  { unique: true, columns: [table.userId, table.vehicleId] },
]);

export const insertVehicleBrowsingHistorySchema = createInsertSchema(vehicleBrowsingHistory).omit({
  id: true,
  viewCount: true,
  createdAt: true,
});

export type InsertVehicleBrowsingHistory = z.infer<typeof insertVehicleBrowsingHistorySchema>;
export type VehicleBrowsingHistory = typeof vehicleBrowsingHistory.$inferSelect;

// Mileage Logs table - track mileage history for anomaly detection
export const mileageLogs = pgTable("mileage_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
  mileage: integer("mileage").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_mileage_logs_vehicle_id").on(table.vehicleId),
  index("idx_mileage_logs_created_at").on(table.createdAt),
]);

export const insertMileageLogSchema = createInsertSchema(mileageLogs).omit({
  id: true,
  createdAt: true,
});

export type InsertMileageLog = z.infer<typeof insertMileageLogSchema>;
export type MileageLog = typeof mileageLogs.$inferSelect;

// Vehicle Insights table - computed intelligence data for dashboard
export const vehicleInsights = pgTable("vehicle_insights", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }).unique(),
  resaleValue: integer("resale_value"), // estimated value in cents
  maintenanceRiskScore: integer("maintenance_risk_score").notNull().default(20), // 0-100
  nextMaintenanceType: text("next_maintenance_type"), // e.g. "Oil Change", "Brake Service"
  nextMaintenanceMiles: integer("next_maintenance_miles"), // miles until due
  efficiencyScore: integer("efficiency_score").notNull().default(75), // 0-100
  anomalyFlag: boolean("anomaly_flag").notNull().default(false), // mileage anomaly detected
  summary: text("summary"), // textual summary of vehicle health/value
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_vehicle_insights_vehicle_id").on(table.vehicleId),
]);

export const insertVehicleInsightsSchema = createInsertSchema(vehicleInsights).omit({
  id: true,
  updatedAt: true,
});

export type InsertVehicleInsights = z.infer<typeof insertVehicleInsightsSchema>;
export type VehicleInsights = typeof vehicleInsights.$inferSelect;

// Vehicle Condition Analysis table - AI-powered condition notes analysis
export const vehicleConditionAnalysis = pgTable("vehicle_condition_analysis", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }).unique(),
  rawNotes: text("raw_notes"),
  parsedIssues: jsonb("parsed_issues").$type<Array<{ issue: string; category: string; severity: number }>>(),
  severityScore: integer("severity_score").notNull().default(0),
  impactOnRisk: integer("impact_on_risk").notNull().default(0),
  impactOnResale: integer("impact_on_resale").notNull().default(0),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_condition_analysis_vehicle_id").on(table.vehicleId),
]);

export const insertVehicleConditionAnalysisSchema = createInsertSchema(vehicleConditionAnalysis).omit({
  id: true,
  updatedAt: true,
});

export type InsertVehicleConditionAnalysis = z.infer<typeof insertVehicleConditionAnalysisSchema>;
export type VehicleConditionAnalysis = typeof vehicleConditionAnalysis.$inferSelect;

// Vehicle Valuations table - market-driven valuation data from pricing APIs
export const vehicleValuations = pgTable("vehicle_valuations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }).unique(),
  
  // Core market values (stored in cents for precision)
  marketValueNow: integer("market_value_now"), // Current fair market value
  rangeLow: integer("range_low"), // Worst-case/below-market value
  rangeHigh: integer("range_high"), // Best-case/above-market value
  dealerRetailValue: integer("dealer_retail_value"), // Buying from dealer
  privatePartyValue: integer("private_party_value"), // Selling person-to-person
  tradeInValue: integer("trade_in_value"), // Selling to dealer
  
  // Comparables data
  comparablesCount: integer("comparables_count").default(0), // Number of similar vehicles used
  avgComparablePrice: integer("avg_comparable_price"), // Average price of comparables
  avgComparableMiles: integer("avg_comparable_miles"), // Average mileage of comparables
  
  // Forecast data
  forecast3Month: integer("forecast_3_month"), // Predicted value in 3 months
  forecast12Month: integer("forecast_12_month"), // Predicted value in 12 months
  forecastTrend: varchar("forecast_trend", { length: 10 }), // 'up', 'down', 'stable'
  monthlyDepreciation: integer("monthly_depreciation"), // Average monthly depreciation in cents
  
  // Mileage-adjusted curve data
  mileageAtValuation: integer("mileage_at_valuation"), // Mileage when valuation was computed
  mileageAdjustmentPerMile: integer("mileage_adjustment_per_mile"), // Value change per mile (in cents)
  
  // Provider metadata
  dataProvider: varchar("data_provider", { length: 50 }).default("internal"), // 'marketcheck', 'internal', etc
  providerConfidence: integer("provider_confidence"), // 0-100 confidence score
  rawProviderResponse: jsonb("raw_provider_response"), // Raw API response for debugging
  
  // Refresh tracking
  lastRefreshAt: timestamp("last_refresh_at").defaultNow(),
  lastRefreshMileage: integer("last_refresh_mileage"), // Mileage at last refresh
  nextRefreshDue: timestamp("next_refresh_due"), // When to refresh next
  refreshError: text("refresh_error"), // Last error message if refresh failed
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_vehicle_valuations_vehicle_id").on(table.vehicleId),
  index("idx_vehicle_valuations_next_refresh").on(table.nextRefreshDue),
]);

export const insertVehicleValuationSchema = createInsertSchema(vehicleValuations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertVehicleValuation = z.infer<typeof insertVehicleValuationSchema>;
export type VehicleValuation = typeof vehicleValuations.$inferSelect;

// =====================================================
// EVOSYNC L4 INTELLIGENCE UPGRADE TABLES
// =====================================================

// User AI Profiles - persistent preferences for EvoSync personalization
export const userAiProfiles = pgTable("user_ai_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }).unique(),
  
  // Maintenance style preferences
  maintenanceStyle: varchar("maintenance_style", { length: 20 }).default("balanced"), // minimal, balanced, proactive
  riskTolerance: varchar("risk_tolerance", { length: 20 }).default("moderate"), // low, moderate, high
  costSensitivity: varchar("cost_sensitivity", { length: 20 }).default("moderate"), // budget, moderate, premium
  communicationStyle: varchar("communication_style", { length: 20 }).default("balanced"), // casual, balanced, detailed
  
  // Part/service preferences
  partsPreference: varchar("parts_preference", { length: 20 }).default("balanced"), // oem, balanced, aftermarket
  preferredShops: text("preferred_shops").array(), // array of mechanic IDs
  diyLevel: varchar("diy_level", { length: 20 }).default("none"), // none, basic, intermediate, advanced
  
  // Action bias weights (learned from user behavior)
  actionBiasCreateReminder: integer("action_bias_create_reminder").default(50),
  actionBiasScheduleService: integer("action_bias_schedule_service").default(60),
  actionBiasOrderParts: integer("action_bias_order_parts").default(30),
  actionBiasViewHistory: integer("action_bias_view_history").default(20),
  
  // Location/environment context
  primaryClimate: varchar("primary_climate", { length: 30 }), // cold_snow, hot_dry, hot_humid, mild, coastal
  typicalDrivingMix: varchar("typical_driving_mix", { length: 20 }).default("mixed"), // city, mixed, highway
  
  // Notes for AI context
  notes: text("notes"), // user-provided notes about their driving habits
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_user_ai_profiles_user_id").on(table.userId),
]);

export const insertUserAiProfileSchema = createInsertSchema(userAiProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertUserAiProfile = z.infer<typeof insertUserAiProfileSchema>;
export type UserAiProfile = typeof userAiProfiles.$inferSelect;

// Vehicle AI Profiles - vehicle-specific preferences and learned patterns
export const vehicleAiProfiles = pgTable("vehicle_ai_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }).unique(),
  
  // Computed mileage trends
  avgMilesPerMonth: integer("avg_miles_per_month"), // computed from mileageLogs
  usageIntensity: varchar("usage_intensity", { length: 20 }), // low (<500/mo), moderate (500-1200), high (>1200)
  lastTrendComputedAt: timestamp("last_trend_computed_at"),
  
  // Vehicle-specific preferences
  partsPreference: varchar("parts_preference", { length: 20 }), // oem, balanced, aftermarket (overrides user)
  preferredMechanic: varchar("preferred_mechanic").references(() => mechanics.id, { onDelete: "set null" }),
  
  // Learned patterns
  maintenancePatternNotes: text("maintenance_pattern_notes"), // AI-generated summary of maintenance habits
  knownIssues: text("known_issues").array(), // tracked issues for this vehicle
  
  // Environment context (can differ from user default for this vehicle)
  primaryUseEnvironment: varchar("primary_use_environment", { length: 20 }), // city, mixed, highway
  storedOutdoors: boolean("stored_outdoors").default(false),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_vehicle_ai_profiles_vehicle_id").on(table.vehicleId),
]);

export const insertVehicleAiProfileSchema = createInsertSchema(vehicleAiProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertVehicleAiProfile = z.infer<typeof insertVehicleAiProfileSchema>;
export type VehicleAiProfile = typeof vehicleAiProfiles.$inferSelect;

// AI Alerts - proactive maintenance notifications
export const aiAlerts = pgTable("ai_alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
  
  // Alert content
  alertType: varchar("alert_type", { length: 30 }).notNull(), // maintenance_due, high_risk, recall, health_degradation
  urgency: varchar("urgency", { length: 20 }).notNull(), // urgent_now, plan_soon, monitor, info
  title: varchar("title", { length: 200 }).notNull(),
  message: text("message").notNull(),
  
  // Related data
  systemName: varchar("system_name", { length: 50 }), // which system (brakes, engine, etc)
  riskScore: integer("risk_score"), // 0-100 if applicable
  estimatedCost: integer("estimated_cost"), // in cents
  dueMileage: integer("due_mileage"), // miles until due
  dueDate: timestamp("due_date"), // date when due
  
  // Deep linking
  deepLink: varchar("deep_link", { length: 200 }), // e.g., /maintenance/schedule, /mechanic-finder
  actionLabel: varchar("action_label", { length: 50 }), // e.g., "Schedule Service", "View Details"
  
  // Status tracking
  status: varchar("status", { length: 20 }).default("active"), // active, dismissed, actioned, expired
  dismissedAt: timestamp("dismissed_at"),
  actionedAt: timestamp("actioned_at"),
  expiresAt: timestamp("expires_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_ai_alerts_user_id").on(table.userId),
  index("idx_ai_alerts_vehicle_id").on(table.vehicleId),
  index("idx_ai_alerts_status").on(table.status),
  index("idx_ai_alerts_urgency").on(table.urgency),
  index("idx_ai_alerts_created_at").on(table.createdAt),
]);

export const insertAiAlertSchema = createInsertSchema(aiAlerts).omit({
  id: true,
  createdAt: true,
  dismissedAt: true,
  actionedAt: true,
});

export type InsertAiAlert = z.infer<typeof insertAiAlertSchema>;
export type AiAlert = typeof aiAlerts.$inferSelect;

// Maintenance Predictions - track prediction accuracy for learning
export const maintenancePredictions = pgTable("maintenance_predictions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
  
  // Prediction details
  systemName: varchar("system_name", { length: 50 }).notNull(), // brakes, oil, tires, etc.
  serviceName: varchar("service_name", { length: 100 }).notNull(),
  urgencyAtPrediction: varchar("urgency_at_prediction", { length: 20 }).notNull(), // urgent_now, plan_soon, monitor
  riskScoreAtPrediction: integer("risk_score_at_prediction").notNull(), // 0-100
  
  // Predicted values
  predictedDueMileage: integer("predicted_due_mileage"),
  predictedDueDate: timestamp("predicted_due_date"),
  mileageAtPrediction: integer("mileage_at_prediction").notNull(),
  
  // Outcome tracking (filled when maintenance is performed)
  actualServiceDate: timestamp("actual_service_date"),
  actualServiceMileage: integer("actual_service_mileage"),
  maintenanceRecordId: varchar("maintenance_record_id").references(() => maintenanceRecords.id, { onDelete: "set null" }),
  
  // Accuracy metrics (computed when outcome is recorded)
  mileageError: integer("mileage_error"), // actual - predicted (positive = late, negative = early)
  daysError: integer("days_error"), // actual - predicted in days
  wasAccurate: boolean("was_accurate"), // within acceptable threshold
  
  // Status
  status: varchar("status", { length: 20 }).default("pending"), // pending, confirmed, expired, false_positive
  confirmedAt: timestamp("confirmed_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_maint_predictions_user_id").on(table.userId),
  index("idx_maint_predictions_vehicle_id").on(table.vehicleId),
  index("idx_maint_predictions_system_name").on(table.systemName),
  index("idx_maint_predictions_status").on(table.status),
  index("idx_maint_predictions_created_at").on(table.createdAt),
]);

export const insertMaintenancePredictionSchema = createInsertSchema(maintenancePredictions).omit({
  id: true,
  createdAt: true,
  actualServiceDate: true,
  actualServiceMileage: true,
  maintenanceRecordId: true,
  mileageError: true,
  daysError: true,
  wasAccurate: true,
  confirmedAt: true,
});

export type InsertMaintenancePrediction = z.infer<typeof insertMaintenancePredictionSchema>;
export type MaintenancePrediction = typeof maintenancePredictions.$inferSelect;

// AI Chat History - persistent conversation storage
export const aiMessages = pgTable("ai_messages", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  role: varchar("role", { length: 20 }).notNull(), // "user" | "assistant"
  content: text("content").notNull(),
  imageUrl: varchar("image_url"), // Optional image URL for image messages
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_ai_messages_user_id").on(table.userId),
  index("idx_ai_messages_created_at").on(table.createdAt),
]);

export const insertAiMessageSchema = createInsertSchema(aiMessages).omit({
  id: true,
  createdAt: true,
});

export type InsertAiMessage = z.infer<typeof insertAiMessageSchema>;
export type AiMessage = typeof aiMessages.$inferSelect;
