import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  selectSponsor,
  type SponsorCandidate,
  type SponsorContext,
} from "./sponsorMatching";

const context: SponsorContext = {
  zipCode: "90032",
  placement: "property-page",
  currentDate: "2026-12-20",
};

const baseSponsor: SponsorCandidate = {
  id: "sponsor-1",
  businessName: "Local Business",
  websiteUrl: "https://example.com",
  status: "APPROVED",
  isActive: true,
  startDate: "2026-01-01",
  endDate: "2026-12-31",
  zipCode: "90032",
  radiusMiles: null,
  distanceMiles: null,
  placement: "property-page",
  priority: 1,
};

describe("selectSponsor", () => {
  it("selects an exact ZIP-code match", () => {
    assert.equal(
      selectSponsor(context, [baseSponsor])?.id,
      "sponsor-1"
    );
  });

  it("selects a sponsor within its service radius", () => {
    const nearby = {
      ...baseSponsor,
      zipCode: "90033",
      radiusMiles: 10,
      distanceMiles: 5,
    };

    assert.equal(
      selectSponsor(context, [nearby])?.id,
      "sponsor-1"
    );
  });

  it("rejects an inactive sponsor", () => {
    const inactive = { ...baseSponsor, isActive: false };

    assert.equal(selectSponsor(context, [inactive]), null);
  });

  it("rejects an expired campaign", () => {
    const expired = { ...baseSponsor, endDate: "2026-12-19" };

    assert.equal(selectSponsor(context, [expired]), null);
  });

  it("selects the higher-priority sponsor", () => {
    const lower = { ...baseSponsor, id: "sponsor-a", priority: 1 };
    const higher = { ...baseSponsor, id: "sponsor-b", priority: 5 };

    assert.equal(
      selectSponsor(context, [lower, higher])?.id,
      "sponsor-b"
    );
  });

  it("returns null when no sponsor is eligible", () => {
    const pending = { ...baseSponsor, status: "PENDING" as const };

    assert.equal(selectSponsor(context, [pending]), null);
  });
});
