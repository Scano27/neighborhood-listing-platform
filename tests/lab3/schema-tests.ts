
import { PropertyLab3Schema } from "../../src/lib/lab3/property-schema";

const validProperty = {
  property_id: "PROP-TEST-001",
  address: {
    street: "123 Test Street",
    city: "Los Angeles",
    state: "CA",
  },
  price: 500000,
  bedrooms: 3,
  bathrooms: 2,
  square_feet: 1500,
  amenities: ["Garage", "Patio"],
  zip_code: "90032",
  local_sponsors: ["SPONSOR-001"],
};

const tests = [
  {
    name: "Valid property",
    data: validProperty,
    shouldPass: true,
  },
  {
    name: "Missing property ID",
    data: {
      ...validProperty,
      property_id: undefined,
    },
    shouldPass: false,
  },
  {
    name: "Negative price",
    data: {
      ...validProperty,
      price: -500000,
    },
    shouldPass: false,
  },
  {
    name: "Invalid ZIP code",
    data: {
      ...validProperty,
      zip_code: "90ABC",
    },
    shouldPass: false,
  },
  {
    name: "Unknown property field",
    data: {
      ...validProperty,
      unknown_field: "not allowed",
    },
    shouldPass: false,
  },
];

let passed = 0;

for (const test of tests) {
  const result = PropertyLab3Schema.safeParse(test.data);
  const success = result.success === test.shouldPass;

  console.log(`${success ? "PASS" : "FAIL"}: ${test.name}`);

  if (success) passed++;
}

console.log(`\n${passed} of ${tests.length} tests passed.`);

if (passed !== tests.length) {
  process.exit(1);
}
