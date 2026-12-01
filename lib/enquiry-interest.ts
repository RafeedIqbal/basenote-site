export const enquiryInterests = [
  "Starter Kit", "Perfume Websites", "Private Label", "Branding", "Fragrance Oils", "Consultancy",
  "Tech & AI Products", "Blend Engine", "Alchemy Engine", "Factory ERP", "Not Sure Yet"
] as const;

export type EnquiryInterest = typeof enquiryInterests[number];

export function reportingInterest(value: string | null): EnquiryInterest | "Other" {
  return enquiryInterests.find(interest => interest === value) ?? "Other";
}
