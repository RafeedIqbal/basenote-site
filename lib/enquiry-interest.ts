export const enquiryInterests = [
  "Starter Kit", "Perfume Websites", "Private Label", "Branding", "Fragrance Oils", "Consultancy",
  "Tech & AI Products", "Blend Engine", "Alchemy AI", "Factory ERP", "Not Sure Yet"
] as const;

export type EnquiryInterest = typeof enquiryInterests[number];

// Keep links sent before the product rename working.
export function canonicalInterest<T extends string | null | undefined>(value: T): T | "Alchemy AI" {
  return value === "Alchemy Engine" ? "Alchemy AI" : value;
}

export function reportingInterest(value: string | null): EnquiryInterest | "Other" {
  const canonical = canonicalInterest(value);
  return enquiryInterests.find(interest => interest === canonical) ?? "Other";
}
