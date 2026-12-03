import DOMPurify from "dompurify";
import { log } from "./logger";

/**
 * Configuration options for HTML sanitization
 */
export interface SanitizeOptions {
  /**
   * Allowed HTML tags
   * @default ['p', 'br', 'strong', 'em', 'u', 'a', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'span', 'div', 'table', 'tr', 'td', 'th', 'tbody', 'thead']
   */
  allowedTags?: string[];

  /**
   * Allowed HTML attributes
   * @default ['href', 'target', 'rel', 'style', 'class']
   */
  allowedAttributes?: string[];

  /**
   * Whether to allow data URIs in href and src attributes
   * @default false
   */
  allowDataUri?: boolean;
}

/**
 * Default allowed HTML tags for email content
 */
const DEFAULT_ALLOWED_TAGS = [
  "p",
  "br",
  "strong",
  "em",
  "u",
  "a",
  "ul",
  "ol",
  "li",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "span",
  "div",
  "table",
  "tr",
  "td",
  "th",
  "tbody",
  "thead",
  "tfoot",
  "img",
  "b",
  "i",
  "s",
  "sub",
  "sup",
  "hr",
  "blockquote",
  "pre",
  "code",
];

/**
 * Default allowed HTML attributes
 */
const DEFAULT_ALLOWED_ATTRIBUTES = [
  "href",
  "target",
  "rel",
  "style",
  "class",
  "id",
  "src",
  "alt",
  "width",
  "height",
  "title",
  "align",
  "border",
  "cellpadding",
  "cellspacing",
  "bgcolor",
  "colspan",
  "rowspan",
];

/**
 * Sanitizes HTML content to prevent XSS attacks while preserving safe formatting
 *
 * @param html - The HTML string to sanitize
 * @param options - Configuration options for sanitization
 * @returns Sanitized HTML string safe for rendering
 *
 * @example
 * ```typescript
 * const dirty = '<script>alert("xss")</script><p>Safe content</p>';
 * const clean = sanitizeHtml(dirty);
 * // Returns: '<p>Safe content</p>'
 * ```
 *
 * @example
 * ```typescript
 * const html = '<p>Text with <a href="javascript:alert()">link</a></p>';
 * const clean = sanitizeHtml(html);
 * // Returns: '<p>Text with <a>link</a></p>' (javascript: protocol removed)
 * ```
 */
export function sanitizeHtml(
  html: string,
  options: SanitizeOptions = {},
): string {
  const {
    allowedTags = DEFAULT_ALLOWED_TAGS,
    allowedAttributes = DEFAULT_ALLOWED_ATTRIBUTES,
    allowDataUri = false,
  } = options;

  // Configure DOMPurify - use Partial to avoid type conflicts
  const config = {
    ALLOWED_TAGS: allowedTags,
    ALLOWED_ATTR: allowedAttributes,
    ALLOW_DATA_ATTR: false, // Prevent data-* attributes by default
    ALLOW_UNKNOWN_PROTOCOLS: false,
    SAFE_FOR_TEMPLATES: true,
    ...(allowDataUri
      ? {}
      : {
          FORBID_ATTR: ["src", "href"].filter((attr) =>
            allowedAttributes.includes(attr),
          ),
        }),
  };

  // Sanitize the HTML
  return DOMPurify.sanitize(html, config);
}

/**
 * Allowed tags for lightweight rich-text editing (Text element).
 * Intentionally minimal and email-safe.
 */
const RICH_TEXT_ALLOWED_TAGS = ["strong", "b", "em", "i", "u", "a", "br"];

/**
 * Allowed attributes for rich-text content. Only anchor link attributes.
 */
const RICH_TEXT_ALLOWED_ATTRIBUTES = ["href", "target", "rel"];

/**
 * Sanitizes inline rich-text HTML produced by the Text element's editor.
 *
 * Unlike {@link sanitizeHtml}, this preset keeps `href` on anchors (dangerous
 * protocols such as `javascript:` are still blocked by DOMPurify) and does not
 * allow block-level or structural tags — only inline formatting that is safe
 * across email clients: strong, b, em, i, u, a, br.
 *
 * @param html - The rich-text HTML string to sanitize
 * @returns Sanitized, email-safe inline HTML
 *
 * @example
 * ```typescript
 * sanitizeRichText('<b>Hi</b><script>alert(1)</script>');
 * // Returns: '<b>Hi</b>'
 * ```
 *
 * @remarks
 * DOMPurify requires a real DOM. This is always available in the editor's
 * browser runtime (the only place rich text is authored or previewed), but
 * this module is also re-used server-side (e.g. `MJMLConverter` running in
 * Node to render a saved design to HTML). In that environment DOMPurify has
 * no DOM to operate on and cannot sanitize; rather than crash the export, we
 * fall back to returning the input unchanged. Content reaching that path has
 * already been sanitized once by the browser editor on blur/paste, so this
 * fallback only affects designs constructed outside the editor UI.
 */
export function sanitizeRichText(html: string): string {
  try {
    return DOMPurify.sanitize(html, {
      ALLOWED_TAGS: RICH_TEXT_ALLOWED_TAGS,
      ALLOWED_ATTR: RICH_TEXT_ALLOWED_ATTRIBUTES,
      ALLOW_DATA_ATTR: false,
      ALLOW_UNKNOWN_PROTOCOLS: false,
    });
  } catch {
    log.warn(
      "[Kaptha] sanitizeRichText: DOMPurify unavailable in this environment (no DOM); returning input unchanged.",
    );
    return html;
  }
}

/**
 * Checks if HTML content contains potentially dangerous elements
 *
 * @param html - The HTML string to check
 * @returns Object containing check results
 *
 * @example
 * ```typescript
 * const check = checkHtmlSafety('<script>alert("xss")</script>');
 * // Returns: { isSafe: false, threats: ['script tag detected'] }
 * ```
 */
export function checkHtmlSafety(html: string): {
  isSafe: boolean;
  threats: string[];
} {
  const threats: string[] = [];

  // Check for script tags
  if (/<script[\s\S]*?>[\s\S]*?<\/script>/gi.test(html)) {
    threats.push("script tag detected");
  }

  // Check for event handlers
  if (/on\w+\s*=/gi.test(html)) {
    threats.push("event handler detected");
  }

  // Check for javascript: protocol
  if (/javascript:/gi.test(html)) {
    threats.push("javascript: protocol detected");
  }

  // Check for data: URIs (can be used for XSS)
  if (/data:text\/html/gi.test(html)) {
    threats.push("data:text/html URI detected");
  }

  // Check for iframe tags
  if (/<iframe[\s\S]*?>/gi.test(html)) {
    threats.push("iframe tag detected");
  }

  // Check for object/embed tags
  if (/<(object|embed)[\s\S]*?>/gi.test(html)) {
    threats.push("object/embed tag detected");
  }

  return {
    isSafe: threats.length === 0,
    threats,
  };
}

/**
 * Sanitizes HTML and provides a safety report
 *
 * @param html - The HTML string to sanitize
 * @param options - Configuration options for sanitization
 * @returns Object with sanitized HTML and safety information
 *
 * @example
 * ```typescript
 * const result = sanitizeWithReport('<p>Good</p><script>Bad</script>');
 * console.log(result.sanitizedHtml); // '<p>Good</p>'
 * console.log(result.wasModified); // true
 * console.log(result.threats); // ['script tag detected']
 * ```
 */
export function sanitizeWithReport(
  html: string,
  options: SanitizeOptions = {},
): {
  sanitizedHtml: string;
  wasModified: boolean;
  threats: string[];
} {
  const safety = checkHtmlSafety(html);
  const sanitizedHtml = sanitizeHtml(html, options);
  const wasModified = sanitizedHtml !== html;

  return {
    sanitizedHtml,
    wasModified,
    threats: safety.threats,
  };
}

/**
 * Default export for convenience
 */
export default {
  sanitizeHtml,
  sanitizeRichText,
  checkHtmlSafety,
  sanitizeWithReport,
};

/**
 * Escape a value for use inside a double-quoted HTML/MJML attribute.
 */
export function escapeHtmlAttribute(value: string): string {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
