// Contextual sponsor matching engine.
// Selects eligible sponsors using property location,
// campaign status, placement, and deterministic priority.

export interface SponsorCandidate {
  id: string;
  businessName: string;
  websiteUrl: string;
  status: "APPROVED" | "PENDING" | "REJECTED";
  isActive: boolean;
  startDate: string | null;
  endDate: string | null;
  zipCode: string | null;
  radiusMiles: number | null;
  distanceMiles: number | null;
  placement: string;
  priority: number;
}

export interface SponsorContext {
  zipCode: string;
  placement: string;
  currentDate: string;
}

export function selectSponsor(
  context: SponsorContext,
  candidates: SponsorCandidate[]
): SponsorCandidate | null {
  const eligible = candidates.filter((sponsor) => {
    const approved = sponsor.status === "APPROVED";
    const active = sponsor.isActive;

    const started =
      sponsor.startDate === null ||
      context.currentDate >= sponsor.startDate;

    const notExpired =
      sponsor.endDate === null ||
      context.currentDate <= sponsor.endDate;

    const correctPlacement =
      sponsor.placement === context.placement;

    const locationMatches =
      sponsor.zipCode === context.zipCode ||
      (sponsor.radiusMiles !== null &&
        sponsor.distanceMiles !== null &&
        sponsor.distanceMiles <= sponsor.radiusMiles);

    return (
      approved &&
      active &&
      started &&
      notExpired &&
      correctPlacement &&
      locationMatches
    );
  });

  eligible.sort((a, b) => {
    if (b.priority !== a.priority) {
      return b.priority - a.priority;
    }

    return a.id.localeCompare(b.id);
  });

  return eligible[0] ?? null;
}
