/**
 * Sandeshaya's social media accounts, shown as icons in the site footer.
 *
 * TODO: replace each "#" with the real account link, e.g.
 *   facebook:  "https://www.facebook.com/<page-name>"
 *   whatsapp:  "https://wa.me/94XXXXXXXXX" (or a WhatsApp Channel link)
 *   x:         "https://x.com/<handle>"
 *   instagram: "https://www.instagram.com/<handle>"
 */
export const SOCIAL_LINKS = {
  whatsapp: "#",
  facebook: "#",
  x: "#",
  instagram: "#",
} as const;

export type SocialNetwork = keyof typeof SOCIAL_LINKS;
