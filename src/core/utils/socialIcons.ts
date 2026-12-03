/**
 * Social links: one normalized shape for the canvas, the property editor,
 * the MJML export and the browser HTML fallback.
 *
 * Icon images are MJML's own defaults (white glyph on a brand-coloured
 * background), so MJML and fallback exports look the same and no third-party
 * icon service is needed. Platforms MJML has no icon for use its generic
 * "web" icon.
 */

export interface SocialLink {
  /** Lowercase platform key, e.g. "facebook" */
  platform: string;
  url: string;
}

/** Where MJML hosts its default social icons (used by `<mj-social-element>`). */
export const SOCIAL_ICON_BASE_URL =
  "https://www.mailjet.com/images/theme/v1/icons/ico-social/";

const MJML_SOCIAL_NETWORKS: Record<string, { file: string; color: string }> = {
  facebook: { file: "facebook.png", color: "#3b5998" },
  twitter: { file: "twitter.png", color: "#55acee" },
  x: { file: "twitter-x.png", color: "#000000" },
  google: { file: "google-plus.png", color: "#dc4e41" },
  pinterest: { file: "pinterest.png", color: "#bd081c" },
  linkedin: { file: "linkedin.png", color: "#0077b5" },
  instagram: { file: "instagram.png", color: "#3f729b" },
  web: { file: "web.png", color: "#4BADE9" },
  snapchat: { file: "snapchat.png", color: "#FFFA54" },
  youtube: { file: "youtube.png", color: "#EB3323" },
  tumblr: { file: "tumblr.png", color: "#344356" },
  github: { file: "github.png", color: "#000000" },
  xing: { file: "xing.png", color: "#296366" },
  vimeo: { file: "vimeo.png", color: "#53B4E7" },
  medium: { file: "medium.png", color: "#000000" },
  soundcloud: { file: "soundcloud.png", color: "#EF7F31" },
  dribbble: { file: "dribbble.png", color: "#D95988" },
};

/**
 * Read social links from a social component's props.
 *
 * Canonical shape is `icons: [{ platform, url }]`. Designs made with the old
 * default template use `links: [{ name, href }]`; those are still read. If
 * `icons` is present (even empty) it wins, so deleting every icon in the
 * editor doesn't bring legacy `links` back.
 */
export function getSocialLinks(props: Record<string, any> = {}): SocialLink[] {
  const source = Array.isArray(props.icons)
    ? props.icons
    : Array.isArray(props.links)
      ? props.links
      : [];

  return source
    .filter((item: unknown) => item && typeof item === "object")
    .map((item: Record<string, unknown>) => ({
      platform: String(item.platform ?? item.name ?? "web")
        .trim()
        .toLowerCase(),
      url: String(item.url ?? item.href ?? "#"),
    }));
}

/** True if MJML ships a default icon for this platform. */
export function isMjmlSocialNetwork(platform: string): boolean {
  return platform.toLowerCase() in MJML_SOCIAL_NETWORKS;
}

/** Hosted icon image and background colour for a platform. */
export function getSocialIconImage(platform: string): {
  src: string;
  backgroundColor: string;
} {
  const network =
    MJML_SOCIAL_NETWORKS[platform.toLowerCase()] ?? MJML_SOCIAL_NETWORKS.web!;
  return {
    src: `${SOCIAL_ICON_BASE_URL}${network.file}`,
    backgroundColor: network.color,
  };
}
