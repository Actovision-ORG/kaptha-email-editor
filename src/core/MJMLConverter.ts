/**
 * MJML Converter
 * Converts EmailComponent structure to MJML and HTML
 */

import {
  EmailComponent,
  ColumnsComponent,
  EmailTemplate,
  ExportOptions,
  MergeTag,
} from "./types";
import { safeFetch, UrlValidationOptions } from "./utils/urlValidator";
import { log } from "./utils/logger";
import { escapeHtmlAttribute, sanitizeRichText } from "./utils/sanitize";
import {
  getSocialIconImage,
  getSocialLinks,
  isMjmlSocialNetwork,
} from "./utils/socialIcons";

// Dynamic imports for server-side dependencies
let mjml:
  | ((
      content: string,
      options?: Record<string, boolean>,
    ) => { html: string; errors: { message: string }[] })
  | undefined;
let juice: ((html: string) => string) | undefined;

// Only import MJML and juice in Node.js environment
// Using try-catch to prevent bundler errors in client-side environments
if (typeof window === "undefined") {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    mjml = require("mjml");
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    juice = require("juice");
  } catch (error) {
    // mjml/juice are optional peer dependencies. Stay quiet at import time
    // (this runs during every SSR build); mjmlToHTML() throws a clear error
    // if conversion is actually attempted without them.
    log.debug(
      "MJML/juice not installed; install them or use mjmlApiEndpoint for HTML conversion.",
    );
  }
}

/**
 * Load mjml/juice on first use when the synchronous require() above wasn't
 * possible (Node ESM has no `require`). Variable specifiers plus the ignore
 * hints stop browser bundlers from trying to resolve these optional,
 * Node-only packages in apps that don't install them.
 */
async function loadServerDeps(): Promise<void> {
  if ((mjml && juice) || typeof window !== "undefined") return;
  const load = async (name: string) => {
    const mod = await import(/* webpackIgnore: true */ /* @vite-ignore */ name);
    return mod.default ?? mod;
  };
  try {
    mjml ??= await load("mjml");
    juice ??= await load("juice");
  } catch {
    // Not installed: mjmlToHTML() throws a clear error below.
  }
}

export class MJMLConverter {
  private mergeTags: MergeTag[] = [];
  private mjmlApiEndpoint?: string;
  private urlValidationOptions?: UrlValidationOptions;

  constructor(
    apiEndpoint?: string,
    urlValidationOptions?: UrlValidationOptions,
  ) {
    if (apiEndpoint !== undefined) {
      this.mjmlApiEndpoint = apiEndpoint;
    }
    if (urlValidationOptions !== undefined) {
      this.urlValidationOptions = urlValidationOptions;
    }
  }

  private resolvePadding(props: Record<string, any>): string | undefined {
    if (
      props.paddingTop ||
      props.paddingRight ||
      props.paddingBottom ||
      props.paddingLeft
    ) {
      return `${props.paddingTop || "0"} ${props.paddingRight || "0"} ${props.paddingBottom || "0"} ${props.paddingLeft || "0"}`;
    }

    return props.padding;
  }

  /**
   * Add merge tags
   */
  public addMergeTags(tags: MergeTag[]): void {
    this.mergeTags = [...this.mergeTags, ...tags];
  }

  /**
   * Get all merge tags
   */
  public getMergeTags(): MergeTag[] {
    return this.mergeTags;
  }

  /**
   * Convert component to MJML
   */
  public componentToMJML(component: EmailComponent): string {
    switch (component.type) {
      case "text":
        return this.textToMJML(component);
      case "button":
        return this.buttonToMJML(component);
      case "image":
        return this.imageToMJML(component);
      case "divider":
        return this.dividerToMJML(component);
      case "spacer":
        return this.spacerToMJML(component);
      case "social":
        return this.socialToMJML(component);
      case "video":
        return this.videoToMJML(component);
      case "html":
        return this.htmlToMJML(component);
      case "columns":
        return this.columnsToMJML(component);
      case "section":
        return this.sectionToMJML(component);
      case "accordion":
        return this.accordionToMJML(component);
      case "carousel":
        return this.carouselToMJML(component);
      case "menu":
        return this.menuToMJML(component);
      case "conditional":
        return this.conditionalToMJML(component);
      default:
        return "";
    }
  }

  private textToMJML(component: EmailComponent): string {
    const {
      text = "",
      fontSize,
      fontWeight,
      fontFamily,
      lineHeight,
      color,
      backgroundColor,
      align,
    } = component.props;
    const attrs: string[] = [];
    const padding = this.resolvePadding(component.props);

    if (fontSize) attrs.push(`font-size="${fontSize}"`);
    if (fontWeight) attrs.push(`font-weight="${fontWeight}"`);
    if (fontFamily) attrs.push(`font-family="${fontFamily}"`);
    if (lineHeight) attrs.push(`line-height="${lineHeight}"`);
    if (color) attrs.push(`color="${color}"`);
    if (backgroundColor)
      attrs.push(`container-background-color="${backgroundColor}"`);
    if (align) attrs.push(`align="${align}"`);
    if (padding) attrs.push(`padding="${padding}"`);

    // Text is stored as lightweight rich-text HTML. Re-sanitize immediately
    // before export so the exported MJML never depends on the editor having
    // already sanitized it (e.g. a design loaded/edited outside the UI).
    return `<mj-text ${attrs.join(" ")}>${sanitizeRichText(text)}</mj-text>`;
  }

  private buttonToMJML(component: EmailComponent): string {
    const {
      text = "Button",
      href = "#",
      backgroundColor,
      color,
      borderRadius,
      padding,
      align,
    } = component.props;
    const attrs: string[] = [`href="${href}"`];

    if (backgroundColor) attrs.push(`background-color="${backgroundColor}"`);
    if (color) attrs.push(`color="${color}"`);
    if (borderRadius) attrs.push(`border-radius="${borderRadius}"`);
    if (padding) attrs.push(`inner-padding="${padding}"`);
    if (align) attrs.push(`align="${align}"`);

    return `<mj-button ${attrs.join(" ")}>${text}</mj-button>`;
  }

  private imageToMJML(component: EmailComponent): string {
    const {
      src = "",
      alt = "",
      width,
      height,
      href,
      align,
      isLinkEnabled,
      linkTarget,
    } = component.props;
    const attrs: string[] = [`src="${src}"`];

    if (alt) attrs.push(`alt="${alt}"`);
    if (width) attrs.push(`width="${width}"`);
    if (height) attrs.push(`height="${height}"`);
    const shouldLink = (isLinkEnabled ?? !!href) && !!href;
    if (shouldLink) attrs.push(`href="${href}"`);
    if (shouldLink && linkTarget === "_blank") attrs.push(`target="_blank"`);
    if (align) attrs.push(`align="${align}"`);

    return `<mj-image ${attrs.join(" ")} />`;
  }

  private dividerToMJML(component: EmailComponent): string {
    const { borderColor, borderWidth, borderStyle, padding } = component.props;
    const attrs: string[] = [];

    if (borderColor) attrs.push(`border-color="${borderColor}"`);
    if (borderWidth) attrs.push(`border-width="${borderWidth}"`);
    if (borderStyle) attrs.push(`border-style="${borderStyle}"`);
    if (padding) attrs.push(`padding="${padding}"`);

    return `<mj-divider ${attrs.join(" ")} />`;
  }

  private spacerToMJML(component: EmailComponent): string {
    const { height = "20px" } = component.props;
    return `<mj-spacer height="${height}" />`;
  }

  private videoToMJML(component: EmailComponent): string {
    const {
      src,
      poster,
      width = "600px",
      height,
      align = "center",
      alt,
    } = component.props;

    // Email clients don't support <video> tags, so render the poster image as
    // a clickable link that opens the video URL in a new tab.
    const posterImage =
      poster || "https://placehold.co/600x400/1f2933/fff?text=Watch+Video";
    const attrs: string[] = [`src="${posterImage}"`];
    if (src) {
      attrs.push(
        `href="${src}"`,
        `target="_blank"`,
        `rel="noopener noreferrer"`,
      );
    }
    attrs.push(`width="${width}"`);
    if (height && height !== "auto") attrs.push(`height="${height}"`);
    attrs.push(`align="${align}"`, `alt="${alt || "Play video"}"`);

    return `<mj-image ${attrs.join(" ")} />`;
  }

  private htmlToMJML(component: EmailComponent): string {
    const { html, code, padding, backgroundColor, align } = component.props;
    const rawContent = html || code || "";
    // Use mj-raw directly so it works both at top-level and inside columns/sections
    const paddingAttr = padding ? ` padding="${padding}"` : "";
    const bgAttr = backgroundColor
      ? ` background-color="${backgroundColor}"`
      : "";
    const alignAttr = align ? ` align="${align}"` : "";
    return `<mj-text${paddingAttr}${bgAttr}${alignAttr}>${rawContent}</mj-text>`;
  }

  private socialToMJML(component: EmailComponent): string {
    const { mode = "horizontal", iconSize = "30px" } = component.props;
    const attrs = [`mode="${mode}"`, `icon-size="${iconSize}"`];

    const socialElements = getSocialLinks(component.props)
      .map(({ platform, url }) => {
        const href = escapeHtmlAttribute(url);
        if (isMjmlSocialNetwork(platform)) {
          return `<mj-social-element name="${platform}" href="${href}" />`;
        }
        // No MJML default icon (e.g. TikTok): use the generic web icon
        const { src, backgroundColor } = getSocialIconImage(platform);
        return `<mj-social-element src="${src}" background-color="${backgroundColor}" alt="${escapeHtmlAttribute(platform)}" href="${href}" />`;
      })
      .join("\n      ");

    return `<mj-social ${attrs.join(" ")}>
      ${socialElements}
    </mj-social>`;
  }

  private columnsToMJML(component: EmailComponent): string {
    const {
      columnCount = 2,
      width1 = 0,
      width2 = 0,
      width3 = 0,
      width4 = 0,
      backgroundColor,
    } = component.props;
    const widths = [width1, width2, width3, width4].slice(0, columnCount);
    // Row-level background applies to the whole columns container, independent
    // of each column's own background-color.
    const sectionAttrs = backgroundColor
      ? ` background-color="${backgroundColor}"`
      : "";

    // Check if using new column structure or legacy children
    const hasNewStructure = "column1" in component;

    if (hasNewStructure) {
      // New structure: independent column arrays with settings
      const columns = Array.from({ length: columnCount }, (_, i) => {
        const columnKey = `column${i + 1}` as
          | "column1"
          | "column2"
          | "column3"
          | "column4";
        const settingsKey = `columnSettings${i + 1}` as string;
        const columnComponents =
          (component as ColumnsComponent)[columnKey] || [];
        const columnSettings =
          (component.props as Record<string, Record<string, string>>)[
            settingsKey
          ] || {};
        const content = columnComponents
          .map((child: EmailComponent) => this.componentToMJML(child))
          .join("\n        ");

        // Calculate width attribute
        const width = widths[i];
        const widthAttr = width > 0 ? `width="${width}%"` : "";

        // Build column attributes from settings
        const attrs: string[] = [widthAttr];
        if (columnSettings.backgroundColor) {
          attrs.push(`background-color="${columnSettings.backgroundColor}"`);
        }
        if (columnSettings.padding) {
          attrs.push(`padding="${columnSettings.padding}"`);
        }

        const attrsStr = attrs.filter((a) => a).join(" ");

        return `<mj-column ${attrsStr}>
        ${content || "<!-- Empty column -->"}
      </mj-column>`;
      }).join("\n      ");

      return `<mj-section${sectionAttrs}>
      ${columns}
    </mj-section>`;
    } else {
      // Legacy structure: flat children array (backward compatibility)
      const children = component.children || [];
      const columns = Array.from({ length: columnCount }, (_, i) => {
        const columnChildren = children.filter(
          (_, idx) => idx % columnCount === i,
        );
        const content = columnChildren
          .map((child) => this.componentToMJML(child))
          .join("\n        ");

        const width = widths[i];
        const widthAttr = width > 0 ? `width="${width}%"` : "";

        return `<mj-column ${widthAttr}>
        ${content}
      </mj-column>`;
      }).join("\n      ");

      return `<mj-section${sectionAttrs}>
      ${columns}
    </mj-section>`;
    }
  }

  private sectionToMJML(component: EmailComponent): string {
    const { backgroundColor, padding } = component.props;
    const attrs: string[] = [];

    if (backgroundColor) attrs.push(`background-color="${backgroundColor}"`);
    if (padding) attrs.push(`padding="${padding}"`);

    const children = component.children || [];
    const content = children
      .map((child) => this.componentToMJML(child))
      .join("\n      ");

    return `<mj-section ${attrs.join(" ")}>
      <mj-column>
        ${content}
      </mj-column>
    </mj-section>`;
  }

  private accordionToMJML(component: EmailComponent): string {
    const {
      items = [],
      titleColor,
      titleBackground,
      contentColor,
      contentBackground,
      borderColor,
      padding,
    } = component.props;

    // MJML doesn't have a native accordion component.
    // Render all items expanded inside proper mj-section > mj-column structure.
    const accordionItems = items
      .map((item: { title: string; content: string; isOpen?: boolean }) => {
        return `<mj-section border="1px solid ${borderColor || "#dee2e6"}" padding="0">
        <mj-column>
          <mj-text font-weight="bold" background-color="${titleBackground || "#f8f9fa"}" color="${titleColor || "#212529"}" padding="12px 16px" css-class="accordion-title">
            ${item.title}
          </mj-text>
          <mj-text background-color="${contentBackground || "#ffffff"}" color="${contentColor || "#6c757d"}" padding="12px 16px" css-class="accordion-content">
            ${item.content}
          </mj-text>
        </mj-column>
      </mj-section>`;
      })
      .join("\n    ");

    return `<mj-wrapper padding="${padding || "10px"}">
    ${accordionItems}
    </mj-wrapper>`;
  }

  private carouselToMJML(component: EmailComponent): string {
    const { items = [], height, backgroundColor } = component.props;

    // Render all slides stacked for maximum email-client compatibility
    // (mj-carousel only works in Apple Mail / iOS Mail)
    if (items.length === 0) return "";

    const sectionAttrs: string[] = [];
    if (backgroundColor)
      sectionAttrs.push(`background-color="${backgroundColor}"`);

    const slidesMJML = items
      .map(
        (item: {
          image: string;
          title?: string;
          description?: string;
          link?: string;
          buttonText?: string;
        }) => {
          const imgAttrs: string[] = [`src="${item.image}"`];
          if (item.title) imgAttrs.push(`alt="${item.title}"`);
          if (height) imgAttrs.push(`height="${height}"`);
          imgAttrs.push('padding="0 0 8px 0"');

          const imgTag = item.link
            ? `<mj-image ${imgAttrs.join(" ")} href="${item.link}" />`
            : `<mj-image ${imgAttrs.join(" ")} />`;

          const captionParts: string[] = [];
          if (item.title) {
            captionParts.push(
              `<h3 style="margin:0 0 8px 0;font-size:20px;">${item.title}</h3>`,
            );
          }
          if (item.description) {
            captionParts.push(
              `<p style="margin:0 0 12px 0;font-size:14px;">${item.description}</p>`,
            );
          }
          if (item.buttonText) {
            captionParts.push(
              `<a href="${item.link || "#"}" style="display:inline-block;background-color:#007bff;color:#ffffff;padding:10px 20px;border-radius:4px;text-decoration:none;font-weight:600;">${item.buttonText}</a>`,
            );
          }

          const captionTag =
            captionParts.length > 0
              ? `\n        <mj-text align="center" padding="0 0 16px 0">\n          ${captionParts.join("\n          ")}\n        </mj-text>`
              : "";

          return `        ${imgTag}${captionTag}`;
        },
      )
      .join("\n");

    return `<mj-section ${sectionAttrs.join(" ")}>
      <mj-column>
${slidesMJML}
      </mj-column>
    </mj-section>`;
  }

  private menuToMJML(component: EmailComponent): string {
    const {
      items = [],
      layout,
      align,
      backgroundColor,
      textColor,
      padding,
      fontSize,
      separator,
      separatorColor,
    } = component.props;

    const fontSizeStyle = fontSize ? `font-size:${fontSize};` : "";
    // Every generated link opens in a new tab and drops the opener reference.
    const linkRel = ` target="_blank" rel="noopener noreferrer"`;

    if (layout === "vertical") {
      // Vertical menu as text links
      const menuItems = items
        .map(
          (item: { label: string; href: string }) =>
            `<mj-text align="${align || "center"}" padding="8px 0">
          <a href="${item.href}"${linkRel} style="color:${textColor || "#ffffff"};text-decoration:none;font-weight:500;${fontSizeStyle}">${item.label}</a>
        </mj-text>`,
        )
        .join("\n      ");

      return `<mj-section background-color="${backgroundColor || "#4F46E5"}" padding="${padding || "15px 20px"}">
      <mj-column>
        ${menuItems}
      </mj-column>
    </mj-section>`;
    } else {
      // Horizontal menu with navbar
      const menuLinks = items
        .map((item: { label: string; href: string }, index: number) => {
          const sep =
            separator && index < items.length - 1
              ? ` <span style="color:${separatorColor || "rgba(255,255,255,0.2)"};">|</span>`
              : "";
          return `<a href="${item.href}"${linkRel} style="color:${textColor || "#ffffff"};text-decoration:none;padding:8px 16px;font-weight:500;${fontSizeStyle}display:inline-block;">${item.label}</a>${sep}`;
        })
        .join("");

      return `<mj-section background-color="${backgroundColor || "#4F46E5"}" padding="${padding || "15px 20px"}">
      <mj-column>
        <mj-text align="${align || "center"}">
          ${menuLinks}
        </mj-text>
      </mj-column>
    </mj-section>`;
    }
  }

  private conditionalToMJML(component: EmailComponent): string {
    const {
      variants = [],
      activeVariant = 0,
      fallbackComponents = [],
    } = component.props;
    const activeVar = variants[activeVariant];

    if (!activeVar) {
      // Use fallback
      const fallback = fallbackComponents
        .map((c: EmailComponent) => this.componentToMJML(c))
        .join("\n      ");
      return fallback;
    }

    // Generate conditional MJML with mj-raw for HTML comments
    const condition = activeVar.condition || "";
    const components = activeVar.components || [];
    const content = components
      .map((c: EmailComponent) => this.componentToMJML(c))
      .join("\n      ");

    if (condition) {
      return `<mj-raw>
      <!-- ${condition} -->
    </mj-raw>
    <mj-section>
      <mj-column>
        ${content}
      </mj-column>
    </mj-section>
    <mj-raw>
      <!-- {{endif}} -->
    </mj-raw>`;
    }

    return `<mj-section>
      <mj-column>
        ${content}
      </mj-column>
    </mj-section>`;
  }

  /**
   * Component types that already emit a valid direct child of <mj-body>
   * (an mj-section or mj-wrapper). All other (inline) components produce
   * column-level content and must be wrapped in mj-section > mj-column when
   * placed at the top level of the body.
   */
  private static readonly BLOCK_LEVEL_TYPES = new Set([
    "columns",
    "section",
    "accordion",
    "carousel",
    "menu",
    "conditional",
  ]);

  private wrapTopLevel(component: EmailComponent): string {
    const mjml = this.componentToMJML(component);
    if (!mjml) return "";
    if (MJMLConverter.BLOCK_LEVEL_TYPES.has(component.type)) {
      return mjml;
    }
    // Inline component: wrap in a section/column so the MJML is valid.
    return `<mj-section>
      <mj-column>
        ${mjml}
      </mj-column>
    </mj-section>`;
  }

  /**
   * Convert email template to MJML
   */
  public templateToMJML(template: EmailTemplate): string {
    const components = template.components || [];
    const body = components
      .map((comp) => "    " + this.wrapTopLevel(comp))
      .join("\n");

    return `<mjml>
  <mj-head>
    <mj-title>${template.name || "Email Template"}</mj-title>
    ${template.subject ? `<mj-preview>${template.subject}</mj-preview>` : ""}
    <mj-attributes>
      <mj-all font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" />
    </mj-attributes>
  </mj-head>
  <mj-body>
${body}
  </mj-body>
</mjml>`;
  }

  /**
   * Convert MJML to HTML
   */
  public async mjmlToHTML(
    mjmlCode: string,
    options: ExportOptions = {},
  ): Promise<string> {
    // If API endpoint is configured, use it (for browser environments)
    if (this.mjmlApiEndpoint) {
      try {
        // Validate and fetch using safe fetch with URL validation
        const response = await safeFetch(this.mjmlApiEndpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ mjml: mjmlCode }),
          timeout: 10000, // 10 second timeout for MJML conversion
          ...this.urlValidationOptions,
        });

        if (!response.ok) {
          throw new Error(`API request failed: ${response.statusText}`);
        }

        const data = await response.json();

        if (data.errors && data.errors.length > 0) {
          log.error("MJML Errors:", data.errors);
        }

        return data.html;
      } catch (error) {
        log.error("Error converting MJML to HTML via API:", error);
        throw error;
      }
    }

    // Server-side conversion (Node.js environment)
    await loadServerDeps();
    if (!mjml || !juice) {
      throw new Error(
        "MJML to HTML conversion needs the optional `mjml` and `juice` packages (Node.js only): npm install mjml juice. In the browser, configure an mjmlApiEndpoint instead.",
      );
    }

    const { beautify = false, minify = false, inlineCSS = true } = options;

    try {
      // mjml-core ignores `beautify` (CLI-only) and warns when it's passed,
      // so only forward it if a caller explicitly asks for it.
      const result = mjml(mjmlCode, {
        keepComments: false,
        minify,
        ...(beautify && { beautify }),
      });

      if (result.errors && result.errors.length > 0) {
        console.error("MJML Errors:", result.errors);
      }

      // Inline CSS for better email client compatibility
      if (inlineCSS) {
        return juice(result.html);
      }

      return result.html;
    } catch (error) {
      console.error("Error converting MJML to HTML:", error);
      throw error;
    }
  }

  /**
   * Replace merge tags in HTML
   */
  public replaceMergeTags(html: string, data: Record<string, string>): string {
    let result = html;
    this.mergeTags.forEach((tag) => {
      const regex = new RegExp(`{{${tag.value}}}`, "g");
      result = result.replace(regex, data[tag.value] || "");
    });
    return result;
  }

  /**
   * Export template to HTML
   */
  public async exportTemplate(
    template: EmailTemplate,
    options: ExportOptions = {},
  ): Promise<string> {
    const mjmlCode = this.templateToMJML(template);
    return await this.mjmlToHTML(mjmlCode, options);
  }
}

export default MJMLConverter;
