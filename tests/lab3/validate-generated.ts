
import { readFileSync } from "node:fs";
import { validatePropertyCollection } from "../../src/lib/lab3/validator";

const filePath = "data/generated/properties-ai-studio-raw.json";

const rawData: unknown = JSON.parse(
  readFileSync(filePath, "utf-8")
);

if (
  typeof rawData !== "object" ||
  rawData === null ||
  !("properties" in rawData) ||
  !Array.isArray(rawData.properties)
) {
  console.error("Invalid JSON structure: expected a properties array.");
  process.exit(1);
}

const result = validatePropertyCollection(rawData.properties);

if (!result.success) {
  console.error("Property validation failed:");
  console.error(result.error.issues);
  process.exit(1);
}

console.log("SUCCESS: All generated properties passed validation.");
console.log(`Validated property count: ${result.data.length}`);
console.log("Property IDs:");

for (const property of result.data) {
  console.log(`- ${property.property_id}`);
}
