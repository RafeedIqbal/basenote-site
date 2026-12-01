"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { PrivateLabelContent, PrivateLabelGuideContent } from "@/data/site-content";

const LabelContext = createContext<PrivateLabelContent | null>(null);
const GuideContext = createContext<PrivateLabelGuideContent | null>(null);

export function PrivateContent({ value, children }: { value: PrivateLabelContent; children: ReactNode }) {
  return <LabelContext.Provider value={value}>{children}</LabelContext.Provider>;
}

export function PrivateGuideContent({ value, children }: { value: PrivateLabelGuideContent; children: ReactNode }) {
  return <GuideContext.Provider value={value}>{children}</GuideContext.Provider>;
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
