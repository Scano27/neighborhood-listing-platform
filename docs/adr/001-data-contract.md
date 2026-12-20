# ADR 001: Property Data Contract and Normalization



## Context



The neighborhood-listing-platform needs a consistent data structure for property listings, property details, sponsor selection, and voice assistant responses.



AI-generated property records must be validated before being used by the application.



## Decision



The project uses Zod as the single source of truth for runtime validation and TypeScript type inference.



The property data contract contains:



- `property_id`: Unique identifier for each property.

- `address`: Nested object containing street, city, and state.

- `price`: Nonnegative numeric property price.

- `bedrooms`: Nonnegative integer.

- `bathrooms`: Nonnegative number.

- `square_feet`: Positive integer.

- `amenities`: Array of amenity strings.

- `zip_code`: Five-digit ZIP code.

- `local_sponsors`: Array of sponsor identifiers.



## Normalization Decisions



The database design separates three concepts:



1. \*\*Property\*\* — Stores property-specific information.

2. \*\*Sponsor\*\* — Stores sponsor business information independently.

3. \*\*PropertySponsor\*\* — Connects properties and sponsors through a many-to-many relationship.



A property may have multiple sponsors, and a sponsor may be associated with multiple properties.



Amenities are stored as an array of strings in the JSON data contract. This keeps the generated records simple for the property listing interface. If the application later requires independent amenity management, filtering, or reuse, amenities can be moved into a separate table with a property-amenity relationship.



Sponsor information is normalized rather than duplicated inside each property record. The `local_sponsors` array contains sponsor identifiers, not repeated sponsor business details.



## Alternatives Considered



- Storing all sponsor information directly inside every property record.

- Storing amenities as one free-text string.

- Creating a separate database table for every amenity immediately.

- Maintaining separate manually written TypeScript interfaces and Zod schemas.



## Consequences



- Property and sponsor information can be maintained independently.

- Many-to-many sponsor relationships are supported.

- Zod validates incoming data at runtime.

- TypeScript types can be inferred from the Zod schema.

- The JSON contract remains straightforward for AI-generated output.

- Future amenity filtering may require a more normalized database structure.



## Validation



The generated AI Studio records are checked using the Zod property schema. Invalid records, including missing IDs, negative prices, malformed ZIP codes, and unknown fields, are rejected.



