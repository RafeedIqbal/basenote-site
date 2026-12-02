"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { EmailFallback } from "@/components/contact/TurnstileField";
import type { PrivateLabelContent, PrivateLabelGuideContent } from "@/data/site-content";
import type { ProjectChoiceValues } from "@/lib/private-label-project";

// Built on the server and passed down, so the form's client code holds no copy of the site content.
export type GuideFormSupport = { choices: ProjectChoiceValues; emailFallback: EmailFallback };

const LabelContext = createContext<PrivateLabelContent | null>(null);
const GuideContext = createContext<PrivateLabelGuideContent | null>(null);
const GuideFormContext = createContext<GuideFormSupport | null>(null);

export function PrivateContent({ value, children }: { value: PrivateLabelContent; children: ReactNode }) {
  return <LabelContext.Provider value={value}>{children}</LabelContext.Provider>;
}

export function PrivateGuideContent({ value, form, children }: { value: PrivateLabelGuideContent; form: GuideFormSupport; children: ReactNode }) {
  return (
    <GuideContext.Provider value={value}>
      <GuideFormContext.Provider value={form}>{children}</GuideFormContext.Provider>
    </GuideContext.Provider>
  );
}

export function usePrivateContent() {
  const privateLabel = useContext(LabelContext);
  if (!privateLabel) throw new Error("Private label content is unavailable.");
  return { privateLabel };
}

export function usePrivateGuide() {
  const guide = useContext(GuideContext);
  if (!guide) throw new Error("Private label guide content is unavailable.");
  return guide;
}

export function useGuideForm() {
  const form = useContext(GuideFormContext);
  if (!form) throw new Error("Private label guide form values are unavailable.");
  return form;
}
