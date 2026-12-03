/**
 * Logging utility with environment-based filtering
 * Prevents sensitive data exposure in production
 */

/**
 * Log levels in order of severity
 */
export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  NONE = 4,
}

/**
 * Logger configuration options
 */
export interface LoggerConfig {
  /**
   * Minimum log level to output
   * @default LogLevel.WARN in production, LogLevel.DEBUG in development
   */
  minLevel?: LogLevel;

  /**
   * Whether to include timestamps in logs
   * @default false
   */
  includeTimestamp?: boolean;

  /**
   * Custom log handler function
   * @default console methods
   */
  customHandler?: (
    level: LogLevel,
    message: string,
    ...args: unknown[]
  ) => void;

  /**
   * Prefix to add to all log messages
   * @default '[Kaptha]'
   */
  prefix?: string;
}

/**
 * Default log level. Libraries should be quiet by default: only errors are
 * printed unless the host app opts in, e.g. `logger.setLevel(LogLevel.DEBUG)`
 * or `new Logger({ minLevel: LogLevel.DEBUG })`.
 */
function getDefaultLogLevel(): LogLevel {
  return LogLevel.ERROR;
}

/**
 * Logger class for consistent, environment-aware logging
 */
export class Logger {
  private config: Required<LoggerConfig>;

  constructor(config: LoggerConfig = {}) {
    this.config = {
      minLevel: config.minLevel ?? getDefaultLogLevel(),
      includeTimestamp: config.includeTimestamp ?? false,
      customHandler: config.customHandler ?? this.defaultHandler.bind(this),
      prefix: config.prefix ?? "[Kaptha]",
    };
  }

  /**
   * Default log handler using console methods
   */
  private defaultHandler(
    level: LogLevel,
    message: string,
    ...args: unknown[]
  ): void {
    const timestamp = this.config.includeTimestamp
      ? `[${new Date().toISOString()}]`
      : "";

    const fullMessage = `${timestamp} ${this.config.prefix} ${message}`;

    switch (level) {
      case LogLevel.DEBUG:
        console.log(fullMessage, ...args);
        break;
      case LogLevel.INFO:
        console.info(fullMessage, ...args);
        break;
      case LogLevel.WARN:
        console.warn(fullMessage, ...args);
        break;
      case LogLevel.ERROR:
        console.error(fullMessage, ...args);
        break;
    }
  }

  /**
   * Check if a log level should be output
   */
  private shouldLog(level: LogLevel): boolean {
    return level >= this.config.minLevel;
  }

  /**
   * Log debug message (only in development)
   */
  public debug(message: string, ...args: unknown[]): void {
    if (this.shouldLog(LogLevel.DEBUG)) {
      this.config.customHandler(LogLevel.DEBUG, message, ...args);
    }
  }

  /**
   * Log info message
   */
  public info(message: string, ...args: unknown[]): void {
    if (this.shouldLog(LogLevel.INFO)) {
      this.config.customHandler(LogLevel.INFO, message, ...args);
    }
  }

  /**
   * Log warning message
   */
  public warn(message: string, ...args: unknown[]): void {
    if (this.shouldLog(LogLevel.WARN)) {
      this.config.customHandler(LogLevel.WARN, message, ...args);
    }
  }

  /**
   * Log error message
   */
  public error(message: string, ...args: unknown[]): void {
    if (this.shouldLog(LogLevel.ERROR)) {
      this.config.customHandler(LogLevel.ERROR, message, ...args);
    }
  }

  /**
   * Update logger configuration
   */
  public configure(config: Partial<LoggerConfig>): void {
    this.config = {
      ...this.config,
      ...config,
    };
  }

  /**
   * Set minimum log level
   */
  public setLevel(level: LogLevel): void {
    this.config.minLevel = level;
  }

  /**
   * Mask sensitive data in logs (API keys, tokens, etc.)
   * @param value - The sensitive value to mask
   * @param visibleChars - Number of characters to show (default: 8)
   */
  public maskSensitive(value: string, visibleChars: number = 8): string {
    if (!value || value.length <= visibleChars) {
      return "*".repeat(value?.length || 0);
    }
    return value.substring(0, visibleChars) + "...";
  }
}

/**
 * Default logger instance with environment-aware configuration
 */
export const logger = new Logger();

/**
 * Simple logging functions for convenience
 * These use the default logger instance
 */
export const log = {
  debug: (message: string, ...args: unknown[]) =>
    logger.debug(message, ...args),
  info: (message: string, ...args: unknown[]) => logger.info(message, ...args),
  warn: (message: string, ...args: unknown[]) => logger.warn(message, ...args),
  error: (message: string, ...args: unknown[]) =>
    logger.error(message, ...args),
};

/**
 * Default export
 */
export default logger;
