/**
 * URL validation utilities to prevent SSRF and other URL-based attacks
 */

/**
 * Configuration options for URL validation
 */
export interface UrlValidationOptions {
  /**
   * Allowed URL protocols
   * @default ['https:']
   */
  allowedProtocols?: string[];

  /**
   * Allowed domain whitelist (if provided, only these domains are allowed)
   * @default undefined (all domains allowed)
   */
  allowedDomains?: string[];

  /**
   * Blocked domains (takes precedence over allowedDomains)
   * @default [] (localhost, 127.0.0.1, internal IPs blocked by default)
   */
  blockedDomains?: string[];

  /**
   * Whether to allow localhost/internal IPs
   * @default false
   */
  allowLocalhost?: boolean;

  /**
   * Request timeout in milliseconds
   * @default 5000
   */
  timeout?: number;
}

/**
 * Default blocked domains and IPs to prevent SSRF
 */
const DEFAULT_BLOCKED_DOMAINS = [
  "localhost",
  "127.0.0.1",
  "0.0.0.0",
  "::1",
  "169.254.169.254", // AWS metadata endpoint
  "metadata.google.internal", // GCP metadata endpoint
];

/**
 * Checks if a hostname is a private/internal IP address
 */
function isPrivateIp(hostname: string): boolean {
  // IPv4 private ranges
  const ipv4Patterns = [
    /^10\./, // 10.0.0.0/8
    /^172\.(1[6-9]|2[0-9]|3[01])\./, // 172.16.0.0/12
    /^192\.168\./, // 192.168.0.0/16
    /^127\./, // 127.0.0.0/8 (loopback)
    /^169\.254\./, // 169.254.0.0/16 (link-local)
  ];

  // IPv6 private/link-local ranges
  const ipv6Patterns = [
    /^::1$/, // loopback
    /^fe80:/i, // link-local
    /^fc00:/i, // unique local
    /^fd00:/i, // unique local
  ];

  return (
    ipv4Patterns.some((pattern) => pattern.test(hostname)) ||
    ipv6Patterns.some((pattern) => pattern.test(hostname))
  );
}

/**
 * Validates a URL against security policies
 *
 * @param url - The URL to validate
 * @param options - Validation options
 * @returns Validation result with details
 *
 * @example
 * ```typescript
 * const result = validateUrl('https://api.example.com/convert');
 * if (!result.isValid) {
 *   console.error('Invalid URL:', result.reason);
 * }
 * ```
 *
 * @example
 * ```typescript
 * // With custom options
 * const result = validateUrl('https://api.example.com', {
 *   allowedDomains: ['api.example.com', 'backup.example.com']
 * });
 * ```
 */
export function validateUrl(
  url: string,
  options: UrlValidationOptions = {},
): {
  isValid: boolean;
  reason?: string;
  parsedUrl?: URL;
} {
  const {
    allowedProtocols = ["https:"],
    allowedDomains,
    blockedDomains = DEFAULT_BLOCKED_DOMAINS,
    allowLocalhost = false,
  } = options;

  // Basic URL format validation
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch (error) {
    return {
      isValid: false,
      reason: "Invalid URL format",
    };
  }

  // Check protocol
  if (!allowedProtocols.includes(parsedUrl.protocol)) {
    return {
      isValid: false,
      reason: `Protocol ${parsedUrl.protocol} not allowed. Allowed protocols: ${allowedProtocols.join(", ")}`,
      parsedUrl,
    };
  }

  // Extract hostname
  const hostname = parsedUrl.hostname.toLowerCase();

  // Check for blocked domains
  if (
    blockedDomains.some(
      (blocked) => hostname === blocked || hostname.endsWith(`.${blocked}`),
    )
  ) {
    return {
      isValid: false,
      reason: `Domain ${hostname} is blocked`,
      parsedUrl,
    };
  }

  // Check for private/internal IPs (unless explicitly allowed)
  if (!allowLocalhost && isPrivateIp(hostname)) {
    return {
      isValid: false,
      reason: `Private IP addresses and localhost are not allowed`,
      parsedUrl,
    };
  }

  // Check domain whitelist (if provided)
  if (allowedDomains && allowedDomains.length > 0) {
    const isAllowed = allowedDomains.some(
      (allowed) => hostname === allowed || hostname.endsWith(`.${allowed}`),
    );

    if (!isAllowed) {
      return {
        isValid: false,
        reason: `Domain ${hostname} not in whitelist. Allowed domains: ${allowedDomains.join(", ")}`,
        parsedUrl,
      };
    }
  }

  return {
    isValid: true,
    parsedUrl,
  };
}

/**
 * Validates and sanitizes a URL, throwing an error if invalid
 *
 * @param url - The URL to validate
 * @param options - Validation options
 * @returns The parsed URL object
 * @throws Error if URL is invalid
 *
 * @example
 * ```typescript
 * try {
 *   const safeUrl = assertValidUrl('https://api.example.com');
 *   fetch(safeUrl.toString());
 * } catch (error) {
 *   console.error('URL validation failed:', error.message);
 * }
 * ```
 */
export function assertValidUrl(
  url: string,
  options: UrlValidationOptions = {},
): URL {
  const result = validateUrl(url, options);

  if (!result.isValid) {
    throw new Error(`URL validation failed: ${result.reason}`);
  }

  return result.parsedUrl!;
}

/**
 * Creates a timeout-wrapped fetch function
 *
 * @param url - The URL to fetch
 * @param init - Fetch init options
 * @param timeout - Timeout in milliseconds (default: 5000)
 * @returns Promise that resolves to the fetch response
 *
 * @example
 * ```typescript
 * const response = await fetchWithTimeout('https://api.example.com', {
 *   method: 'POST',
 *   body: JSON.stringify(data)
 * }, 5000);
 * ```
 */
export async function fetchWithTimeout(
  url: string,
  init?: RequestInit,
  timeout: number = 5000,
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...init,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error(`Request timeout after ${timeout}ms`);
    }
    throw error;
  }
}

/**
 * Validates URL and performs a safe fetch with timeout
 *
 * @param url - The URL to fetch
 * @param options - Validation and fetch options
 * @returns Promise that resolves to the fetch response
 * @throws Error if URL is invalid or request times out
 *
 * @example
 * ```typescript
 * try {
 *   const response = await safeFetch('https://api.example.com/convert', {
 *     method: 'POST',
 *     headers: { 'Content-Type': 'application/json' },
 *     body: JSON.stringify({ mjml: '...' }),
 *     timeout: 5000,
 *     allowedDomains: ['api.example.com']
 *   });
 *   const data = await response.json();
 * } catch (error) {
 *   console.error('Safe fetch failed:', error.message);
 * }
 * ```
 */
export async function safeFetch(
  url: string,
  options: UrlValidationOptions & RequestInit = {},
): Promise<Response> {
  const {
    allowedProtocols,
    allowedDomains,
    blockedDomains,
    allowLocalhost,
    timeout = 5000,
    ...fetchOptions
  } = options;

  // Validate URL first - create proper validation options
  const validationOptions: UrlValidationOptions = {};
  if (allowedProtocols !== undefined)
    validationOptions.allowedProtocols = allowedProtocols;
  if (allowedDomains !== undefined)
    validationOptions.allowedDomains = allowedDomains;
  if (blockedDomains !== undefined)
    validationOptions.blockedDomains = blockedDomains;
  if (allowLocalhost !== undefined)
    validationOptions.allowLocalhost = allowLocalhost;

  const validatedUrl = assertValidUrl(url, validationOptions);

  // Perform fetch with timeout
  return fetchWithTimeout(validatedUrl.toString(), fetchOptions, timeout);
}

/**
 * Default export for convenience
 */
export default {
  validateUrl,
  assertValidUrl,
  fetchWithTimeout,
  safeFetch,
};
