import { reportingInterest } from "./enquiry-interest";
import { PRIVACY_COOKIE, privacyChoice } from "./privacy-choice";

declare global {
  interface Window {
    gtag?: (command: string, name: string | Record<string, string>, fields?: Record<string, string>) => void;
  }
}

export function analyticsAllowed() {
  const cookie = document.cookie.split("; ").find(value => value.startsWith(PRIVACY_COOKIE + "="));
  return privacyChoice(cookie?.slice(PRIVACY_COOKIE.length + 1)).analytics;
}

export function trackingPage() {
  return {
    page_location: location.origin + location.pathname,
    page_referrer: document.referrer ? new URL(document.referrer).origin : ""
  };
}

export function reportEnquiryEvent(event: "generate_lead" | "product_enquiry_click" | "booking_click", interest: string | null) {
  if (!analyticsAllowed()) return;
  window.gtag?.("event", event, { ...trackingPage(), offer: reportingInterest(interest) });
}
