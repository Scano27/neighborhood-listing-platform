
"use client";

import { useEffect, useState } from "react";
import PropertyCard from "../components/PropertyCard";
import SearchFilters from "../components/SearchFilters";
import SponsorBanner from "../components/SponsorBanner";
import type { Property, Sponsor } from "../types";

type DatabaseProperty = {
  id: string;
  title: string;
  address: string;
  city: string;
  price: number;
  bedrooms: number | null;
  bathrooms: number | null;
  square_feet: number | null;
};

const sponsor: Sponsor = {
  id: "sponsor-1",
  businessName: "Neighborhood Realty",
  websiteUrl: "https://example.com",
};

export default function Home() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProperties() {
      try {
        const response = await fetch("/api/properties");

        if (!response.ok) {
          throw new Error("Unable to load property listings.");
        }

        const result = await response.json();

        const mappedProperties: Property[] = (
          result.properties as DatabaseProperty[]
        ).map((item) => ({
          id: item.id,
          title: item.title,
          address: item.address,
          city: item.city,
          price: Number(item.price),
          bedrooms: item.bedrooms ?? 0,
          bathrooms: Number(item.bathrooms ?? 0),
          squareFootage: item.square_feet ?? 0,
          imageUrl: "/property-1.svg",
          imageAltText: `Property listing for ${item.title}`,
          detailsUrl: `#${item.id}`,
        }));

        setProperties(mappedProperties);
      } catch {
        setError("We couldn't load properties. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    loadProperties();
  }, []);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-3xl font-bold">
        Neighborhood Property Listings
      </h1>

      <p className="mt-2 text-gray-600">
        Browse local properties and connect with neighborhood sponsors.
      </p>

      <div className="mt-8">
        <SearchFilters />
      </div>

      <section aria-labelledby="listings-heading" className="mt-8">
        <h2 id="listings-heading" className="text-2xl font-semibold">
          Available Properties
        </h2>

        {loading && (
          <p className="mt-4" role="status">
            Loading properties...
          </p>
        )}

        {error && (
          <p className="mt-4 text-red-600" role="alert">
            {error}
          </p>
        )}

        {!loading && !error && properties.length === 0 && (
          <p className="mt-4">
            No approved properties are currently available.
          </p>
        )}

        {!loading && !error && properties.length > 0 && (
          <div className="mt-4 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {properties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        )}
      </section>

      <div className="mt-8">
        <SponsorBanner sponsor={sponsor} />
      </div>
    </main>
  );
}
