/**
 * Kaptha Email Editor – framework-agnostic core.
 *
 * Types, MJML conversion, templates and utilities. Contains no UI and makes
 * no network requests on its own.
 */

export * from "./types";
export { defaultDesignSystem } from "./types";
export { MJMLConverter } from "./MJMLConverter";
export { emailTemplates, templateCategories } from "./templates";
export {
  sanitizeHtml,
  sanitizeRichText,
  checkHtmlSafety,
  sanitizeWithReport,
  escapeHtmlAttribute,
} from "./utils/sanitize";
export {
  getSocialLinks,
  getSocialIconImage,
  isMjmlSocialNetwork,
  SOCIAL_ICON_BASE_URL,
} from "./utils/socialIcons";
export type { SocialLink } from "./utils/socialIcons";
export {
  validateUrl,
  assertValidUrl,
  fetchWithTimeout,
  safeFetch,
} from "./utils/urlValidator";
export type { UrlValidationOptions } from "./utils/urlValidator";
export { Logger, logger, log, LogLevel } from "./utils/logger";
export {
  VARIABLE_START,
  VARIABLE_END,
  formatEmailBuilderVariable,
  replaceEmailBuilderVariable,
} from "./utils/variables";
export type { EmailBuilderVariable } from "./utils/variables";
