// Copy for the 404 and error pages. Keep this file free of imports: the error
// boundaries are client components and must not pull the full content module.
export const statusPages = {
  notFound: {
    eyebrow: "Error 404",
    title: "We couldn’t find that page",
    description: "The address may have changed, or the page may no longer be published. These are good places to pick up again.",
    links: [
      { label: "Back to the homepage", href: "/" },
      { label: "Private label perfume", href: "/private-label" },
      { label: "Articles", href: "/blogs" },
      { label: "Contact us", href: "/contact" },
    ],
  },
  error: {
    eyebrow: "Something went wrong",
    title: "This page didn’t load",
    description: "The problem is on our side, not yours. Try again in a moment, or go back to the homepage.",
    retry: "Try again",
    links: [
      { label: "Back to the homepage", href: "/" },
      { label: "Contact us", href: "/contact" },
    ],
  },
} as const;

export type StatusPageCopy = {
  eyebrow: string;
  title: string;
  description: string;
  links: ReadonlyArray<{ label: string; href: string }>;
};
