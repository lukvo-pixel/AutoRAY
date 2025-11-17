import OpenAI from "openai";
import pRetry, { AbortError } from "p-retry";
import { storage } from "./storage";
import type { InsertMaintenanceRecord } from "@shared/schema";
import { z } from "zod";

const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY
});

// Helper function to check if error is rate limit or quota violation
function isRateLimitError(error: any): boolean {
  const errorMsg = error?.message || String(error);
  return (
    errorMsg.includes("429") ||
    errorMsg.includes("RATELIMIT_EXCEEDED") ||
    errorMsg.toLowerCase().includes("quota") ||
    errorMsg.toLowerCase().includes("rate limit")
  );
}

/**
 * Helper: Convert image buffer to base64 data URL for Vision API
 */
function imageToDataUrl(buffer: Buffer, mimeType: string): string {
  const base64 = buffer.toString('base64');
  return `data:${mimeType};base64,${base64}`;
}

// Validation schema for AI-extracted maintenance records
const extractedRecordSchema = z.object({
  date: z.string().optional(),
  mileage: z.number().or(z.string()).optional(),
  category: z.string().optional(),
  partName: z.string().optional(),
  serviceType: z.string().optional(),
  cost: z.number().or(z.string()).optional(),
  notes: z.string().optional(),
});

const aiResponseSchema = z.object({
  records: z.array(extractedRecordSchema),
  summary: z.string(),
});

/**
 * Analyze service receipt/photo using AI Vision
 * Extracts maintenance record data from uploaded images
 */
export async function analyzeServiceReceipt(
  userId: string,
  imageFiles: Array<{ buffer: Buffer; mimeType: string }>,
  vehicleId?: string
): Promise<{
  success: boolean;
  records?: Array<Partial<InsertMaintenanceRecord>>;
  message?: string;
  error?: string;
}> {
  try {
    if (!imageFiles || imageFiles.length === 0) {
      return {
        success: false,
        message: "No images provided",
      };
    }

    const prompt = `Analyze these service receipt(s) or maintenance record(s) and extract ALL service information.

For EACH service/item listed on the receipt, extract:
1. **date**: Service date (YYYY-MM-DD format)
2. **mileage**: Vehicle mileage at time of service (number only)
3. **category**: Service category - MUST be one of: Engine, Transmission, Brakes, Suspension, Electrical, Cooling, Tires, Body, Other
4. **partName**: Specific part serviced (e.g., "Engine Oil", "Brake Pads", "Air Filter")
5. **serviceType**: Type of service - MUST be one of: Inspection, Replacement, Repair, Cleaning, Adjustment
6. **cost**: Total cost in dollars (convert to number, e.g., $45.99 becomes 45.99)
7. **notes**: Any additional details from the receipt (shop name, technician notes, warranty info)

IMPORTANT:
- Extract EACH line item as a separate service record
- If a receipt has multiple services (oil change + tire rotation + air filter), return multiple records
- Be thorough - don't miss any services listed
- Use your automotive knowledge to categorize parts correctly
- If mileage isn't shown, leave it as null
- Convert all costs to numbers (remove $ and commas)

Return a JSON object with this structure:
{
  "records": [
    {
      "date": "2024-01-15",
      "mileage": 45230,
      "category": "Engine",
      "partName": "Engine Oil & Filter",
      "serviceType": "Replacement",
      "cost": 45.99,
      "notes": "5W-30 synthetic oil, installed new filter. Performed by Joe's Auto Shop."
    }
  ],
  "summary": "Brief summary of all services found"
}

If the image is not a service receipt or you can't extract any data, return:
{
  "records": [],
  "summary": "Could not identify service receipt in the image. Please upload a clear photo of your service receipt."
}`;

    const content: Array<any> = [
      { type: "text", text: prompt },
      ...imageFiles.map(file => ({
        type: "image_url",
        image_url: {
          url: imageToDataUrl(file.buffer, file.mimeType),
          detail: "high",
        },
      })),
    ];

    const response = await pRetry(
      async () => {
        return await openai.chat.completions.create({
          model: "gpt-5",
          messages: [{ role: "user", content }],
          response_format: { type: "json_object" },
          max_completion_tokens: 8192,
        });
      },
      {
        retries: 7,
        minTimeout: 2000,
        maxTimeout: 128000,
        factor: 2,
        onFailedAttempt: (error) => {
          if (!isRateLimitError(error)) {
            throw new AbortError(error);
          }
        },
      }
    );

    const rawResult = JSON.parse(response.choices[0]?.message?.content || "{}");
    
    // Validate AI output
    const validationResult = aiResponseSchema.safeParse(rawResult);
    if (!validationResult.success) {
      console.error("AI response validation failed:", validationResult.error);
      return {
        success: false,
        message: "Failed to parse AI response properly",
      };
    }

    const result = validationResult.data;

    if (!result.records || result.records.length === 0) {
      return {
        success: false,
        message: result.summary || "No service records found in the image(s)",
      };
    }

    // Transform records to match schema
    const records = result.records.map((record: any) => {
      // Normalize numeric fields
      let mileage = 0;
      if (record.mileage) {
        if (typeof record.mileage === 'string') {
          const str = record.mileage.toLowerCase().trim();
          // Extract number and suffix
          const match = str.match(/([\d,.]+)\s*([a-z]*)/);
          if (match) {
            const num = parseFloat(match[1].replace(/,/g, ''));
            const suffix = match[2];
            // Apply multiplier only for standalone "k" (not "km")
            let multiplier = 1;
            if (suffix === 'k') {
              multiplier = 1000;
            }
            mileage = Math.round(num * multiplier);
          } else {
            // Fallback: extract just digits
            const numStr = str.replace(/[^0-9]/g, '');
            mileage = numStr ? parseInt(numStr, 10) : 0;
          }
        } else {
          mileage = record.mileage;
        }
        mileage = isNaN(mileage) ? 0 : mileage;
      }

      let costCents = 0;
      if (record.cost) {
        const costNum = typeof record.cost === 'string'
          ? parseFloat(record.cost.replace(/[^0-9.]/g, ''))
          : record.cost;
        costCents = isNaN(costNum) ? 0 : Math.round(costNum * 100);
      }

      return {
        date: record.date ? new Date(record.date) : new Date(),
        mileage,
        category: record.category || "Other",
        partName: record.partName || "Unknown Part",
        serviceType: record.serviceType || "Inspection",
        cost: costCents,
        notes: record.notes || result.summary || "",
        vehicleId,
      };
    });

    return {
      success: true,
      records,
      message: `Found ${records.length} service record(s): ${result.summary}`,
    };
  } catch (error) {
    console.error("Error analyzing receipt:", error);
    return {
      success: false,
      message: "Failed to analyze receipt image",
      error: String(error),
    };
  }
}

/**
 * Parse maintenance history from natural language text
 * For conversational imports like "I changed my oil on Jan 15 at 45k miles for $50"
 */
export async function parseMaintenanceFromText(
  userId: string,
  text: string,
  vehicleId?: string
): Promise<{
  success: boolean;
  records?: Array<Partial<InsertMaintenanceRecord>>;
  message?: string;
  error?: string;
}> {
  try {
    const prompt = `The user is describing their vehicle maintenance history. Extract ALL services mentioned and create structured maintenance records.

User's description: "${text}"

For EACH service mentioned, extract:
1. **date**: Service date (YYYY-MM-DD format, infer from description like "last week", "January 15th", "3 months ago")
2. **mileage**: Vehicle mileage if mentioned (number only)
3. **category**: Service category - MUST be one of: Engine, Transmission, Brakes, Suspension, Electrical, Cooling, Tires, Body, Other
4. **partName**: Specific part (e.g., "Engine Oil", "Brake Pads")
5. **serviceType**: MUST be one of: Inspection, Replacement, Repair, Cleaning, Adjustment
6. **cost**: Cost in dollars if mentioned (convert to number)
7. **notes**: Additional context from user's description

Return JSON:
{
  "records": [
    {
      "date": "2024-01-15",
      "mileage": 45000,
      "category": "Engine",
      "partName": "Engine Oil & Filter",
      "serviceType": "Replacement",
      "cost": 50.00,
      "notes": "User mentioned regular oil change"
    }
  ],
  "summary": "Brief summary of services extracted"
}

If no clear maintenance services are described, return:
{
  "records": [],
  "summary": "No specific maintenance services were described. Please provide details like: service type, date, and cost."
}`;

    const response = await pRetry(
      async () => {
        return await openai.chat.completions.create({
          model: "gpt-5",
          messages: [{ role: "user", content: prompt }],
          response_format: { type: "json_object" },
          max_completion_tokens: 4096,
        });
      },
      {
        retries: 7,
        minTimeout: 2000,
        maxTimeout: 128000,
        factor: 2,
        onFailedAttempt: (error) => {
          if (!isRateLimitError(error)) {
            throw new AbortError(error);
          }
        },
      }
    );

    const rawResult = JSON.parse(response.choices[0]?.message?.content || "{}");
    
    // Validate AI output
    const validationResult = aiResponseSchema.safeParse(rawResult);
    if (!validationResult.success) {
      console.error("AI response validation failed:", validationResult.error);
      return {
        success: false,
        message: "Failed to parse AI response properly",
      };
    }

    const result = validationResult.data;

    if (!result.records || result.records.length === 0) {
      return {
        success: false,
        message: result.summary || "Could not extract maintenance services from the description",
      };
    }

    // Transform records
    const records = result.records.map((record: any) => {
      // Normalize numeric fields
      let mileage = 0;
      if (record.mileage) {
        if (typeof record.mileage === 'string') {
          const str = record.mileage.toLowerCase().trim();
          // Extract number and suffix
          const match = str.match(/([\d,.]+)\s*([a-z]*)/);
          if (match) {
            const num = parseFloat(match[1].replace(/,/g, ''));
            const suffix = match[2];
            // Apply multiplier only for standalone "k" (not "km")
            let multiplier = 1;
            if (suffix === 'k') {
              multiplier = 1000;
            }
            mileage = Math.round(num * multiplier);
          } else {
            // Fallback: extract just digits
            const numStr = str.replace(/[^0-9]/g, '');
            mileage = numStr ? parseInt(numStr, 10) : 0;
          }
        } else {
          mileage = record.mileage;
        }
        mileage = isNaN(mileage) ? 0 : mileage;
      }

      let costCents = 0;
      if (record.cost) {
        const costNum = typeof record.cost === 'string'
          ? parseFloat(record.cost.replace(/[^0-9.]/g, ''))
          : record.cost;
        costCents = isNaN(costNum) ? 0 : Math.round(costNum * 100);
      }

      return {
        date: record.date ? new Date(record.date) : new Date(),
        mileage,
        category: record.category || "Other",
        partName: record.partName || "Service",
        serviceType: record.serviceType || "Inspection",
        cost: costCents,
        notes: record.notes || "",
        vehicleId,
      };
    });

    return {
      success: true,
      records,
      message: `Extracted ${records.length} service record(s): ${result.summary}`,
    };
  } catch (error) {
    console.error("Error parsing maintenance text:", error);
    return {
      success: false,
      message: "Failed to parse maintenance description",
      error: String(error),
    };
  }
}
