import React from "react";
import { useEmailEditor } from "../context";
import {
  MJMLConverter,
  log,
  EmailComponent,
  DesignSystem,
  sanitizeRichText,
} from "../../core";
import type { ExportModalProps } from "../types";

// Generate basic HTML from components (fallback when API not available)
export const generateBasicHTML = (
  components: EmailComponent[],
  designSystem: DesignSystem,
): string => {
  const componentToHTML = (comp: EmailComponent): string => {
    switch (comp.type) {
      case "text": {
        const textBg = comp.props.backgroundColor
          ? ` background-color: ${comp.props.backgroundColor};`
          : "";
        const textLineHeight = comp.props.lineHeight
          ? ` line-height: ${comp.props.lineHeight};`
          : "";
        // Text holds lightweight rich-text HTML; sanitize to the email-safe set.
        const textHtml = sanitizeRichText(comp.props.text || "");
        return `<div style="font-size: ${comp.props.fontSize || "16px"}; font-weight: ${comp.props.fontWeight || "400"}; color: ${comp.props.color || "#000"}; text-align: ${comp.props.align || "left"}; padding: ${comp.props.padding || "10px"};${textBg}${textLineHeight} font-family: ${comp.props.fontFamily || designSystem.typography.fontFamily};">${textHtml}</div>`;
      }

      case "button":
        return `<div style="text-align: ${comp.props.align || "center"}; padding: 10px;"><a href="${comp.props.href || "#"}" style="display: inline-block; background-color: ${comp.props.backgroundColor || designSystem.colors.primary}; color: ${comp.props.color || "#fff"}; padding: ${comp.props.padding || "10px 20px"}; border-radius: ${comp.props.borderRadius || "4px"}; text-decoration: none; font-weight: bold; font-family: ${designSystem.typography.fontFamily};">${comp.props.text || "Button"}</a></div>`;

      case "image": {
        const imgTag = `<img src="${comp.props.src || "https://placehold.co/600x400"}" alt="${comp.props.alt || "Image"}" style="width: ${comp.props.width || "auto"}; height: ${comp.props.height || "auto"}; max-width: 100%;" />`;
        const shouldLink =
          (comp.props.isLinkEnabled ?? !!comp.props.href) && !!comp.props.href;
        const linkedImg = shouldLink
          ? `<a href="${comp.props.href}"${comp.props.linkTarget === "_blank" ? ' target="_blank"' : ""}>${imgTag}</a>`
          : imgTag;
        return `<div style="text-align: ${comp.props.align || "center"}; padding: 10px;">${linkedImg}</div>`;
      }

      case "divider":
        return `<hr style="border-color: ${comp.props.borderColor || "#ddd"}; border-width: ${comp.props.borderWidth || "1px"}; border-style: ${comp.props.borderStyle || "solid"}; margin: ${comp.props.padding || "20px 0"};" />`;

      case "spacer":
        return `<div style="height: ${comp.props.height || "20px"};"></div>`;

      case "video": {
        // Email-safe: a clickable poster image that opens the video URL in a
        // new tab. No <video> tag (unsupported in email clients).
        const videoUrl = comp.props.src || "#";
        const posterSrc =
          comp.props.poster ||
          "https://placehold.co/600x400/1f2933/ffffff?text=Watch+Video";
        const vWidth = comp.props.width || "100%";
        const vHeight =
          comp.props.height && comp.props.height !== "auto"
            ? ` height: ${comp.props.height};`
            : "";
        return `<div style="text-align: ${comp.props.align || "center"}; padding: 10px;"><a href="${videoUrl}" target="_blank" rel="noopener noreferrer"><img src="${posterSrc}" alt="${comp.props.alt || "Play video"}" style="display: block; width: ${vWidth};${vHeight} max-width: 100%; border-radius: 4px;" /></a></div>`;
      }

      case "html": {
        const htmlBg = comp.props.backgroundColor
          ? ` background-color: ${comp.props.backgroundColor};`
          : "";
        return `<div style="padding: ${comp.props.padding || "10px"};${htmlBg}">${comp.props.html || comp.props.code || ""}</div>`;
      }

      case "columns":
        const columnCount = comp.props.columnCount || 2;
        const columns = [];
        for (let i = 1; i <= columnCount; i++) {
          const columnKey = `column${i}` as keyof typeof comp;
          const settingsKey = `columnSettings${i}`;
          const columnComponents = (comp[columnKey] as EmailComponent[]) || [];
          const colSettings =
            (comp.props as Record<string, any>)[settingsKey] || {};
          const columnContent = columnComponents.map(componentToHTML).join("");
          const tdStyle = [
            "vertical-align: top",
            `padding: ${colSettings.padding || "10px"}`,
            colSettings.backgroundColor
              ? `background-color: ${colSettings.backgroundColor}`
              : "",
          ]
            .filter(Boolean)
            .join("; ");
          columns.push(`<td style="${tdStyle}">${columnContent}</td>`);
        }
        // Row-level background applies to the whole columns container,
        // independent of each column's own background.
        const rowBg = comp.props.backgroundColor
          ? ` style="background-color: ${comp.props.backgroundColor};"`
          : "";
        return `<table width="100%" cellpadding="0" cellspacing="0" border="0"${rowBg}><tr>${columns.join("")}</tr></table>`;

      case "section":
        const children = (comp.children || []).map(componentToHTML).join("");
        return `<div style="background-color: ${comp.props.backgroundColor || "transparent"}; padding: ${comp.props.padding || "20px"};">${children}</div>`;

      case "social": {
        const icons = comp.props.icons || comp.props.links || [];
        const iconSize = comp.props.iconSize || "32px";
        const socialHtml = icons
          .map(
            (icon: {
              platform?: string;
              name?: string;
              url?: string;
              href?: string;
            }) => {
              const platform = icon.platform || icon.name || "link";
              const url = icon.url || icon.href || "#";
              return `<a href="${url}" style="display:inline-block;margin:0 8px;text-decoration:none;" target="_blank"><img src="https://img.icons8.com/color/48/${platform}.png" alt="${platform}" width="${parseInt(iconSize)}" height="${parseInt(iconSize)}" style="border:0;vertical-align:middle;" /></a>`;
            },
          )
          .join("");
        return `<div style="text-align:${comp.props.align || "center"};padding:${comp.props.padding || "10px"};">${socialHtml}</div>`;
      }

      case "accordion": {
        const accordionItems = comp.props.items || [];
        const titleBg = comp.props.titleBackground || "#f8f9fa";
        const titleColor = comp.props.titleColor || "#212529";
        const contentBg = comp.props.contentBackground || "#ffffff";
        const contentColor = comp.props.contentColor || "#6c757d";
        const borderColor = comp.props.borderColor || "#dee2e6";
        const accHtml = accordionItems
          .map(
            (item: { title: string; content: string }) => `
              <div style="border:1px solid ${borderColor};margin-bottom:4px;border-radius:4px;overflow:hidden;">
                <div style="background-color:${titleBg};color:${titleColor};padding:12px 16px;font-weight:bold;font-size:14px;">${item.title}</div>
                <div style="background-color:${contentBg};color:${contentColor};padding:12px 16px;font-size:14px;">${item.content}</div>
              </div>`,
          )
          .join("");
        return `<div style="padding:${comp.props.padding || "10px"};">${accHtml}</div>`;
      }

      case "carousel": {
        const carouselItems = comp.props.items || [];
        if (carouselItems.length === 0) return "";
        const slidesHtml = carouselItems
          .map(
            (item: {
              image: string;
              title?: string;
              description?: string;
              link?: string;
              buttonText?: string;
            }) => {
              const captionParts: string[] = [];
              if (item.title)
                captionParts.push(
                  `<h3 style="margin:0 0 8px 0;font-size:20px;">${item.title}</h3>`,
                );
              if (item.description)
                captionParts.push(
                  `<p style="margin:0 0 12px 0;font-size:14px;color:#6c757d;">${item.description}</p>`,
                );
              if (item.buttonText)
                captionParts.push(
                  `<a href="${item.link || "#"}" style="display:inline-block;background-color:#007bff;color:#ffffff;padding:10px 20px;border-radius:4px;text-decoration:none;font-weight:600;">${item.buttonText}</a>`,
                );
              const caption =
                captionParts.length > 0
                  ? `<div style="padding:12px 0;text-align:center;">${captionParts.join("")}</div>`
                  : "";
              return `<div style="display:inline-block;width:100%;text-align:center;">
                <img src="${item.image}" alt="${item.title || "Slide"}" style="width:100%;max-width:100%;height:${comp.props.height || "auto"};object-fit:cover;border-radius:8px;" />
                ${caption}
              </div>`;
            },
          )
          .join("");
        return `<div style="text-align:center;padding:${comp.props.padding || "10px"};background-color:${comp.props.backgroundColor || "transparent"};">${slidesHtml}</div>`;
      }

      case "menu": {
        const menuItems = comp.props.items || [];
        const textColor = comp.props.textColor || "#ffffff";
        const menuBg = comp.props.backgroundColor || "#4F46E5";
        const menuAlign = comp.props.align || "center";
        const menuPadding = comp.props.padding || "15px 20px";
        const isVertical = comp.props.layout === "vertical";
        const menuFontSize = comp.props.fontSize
          ? `font-size:${comp.props.fontSize};`
          : "";
        const sep = comp.props.separator
          ? `<span style="color:${comp.props.separatorColor || "rgba(255,255,255,0.2)"};margin:0 4px;">|</span>`
          : "";
        const linksHtml = menuItems
          .map((item: { label: string; href: string }, idx: number) => {
            const separator =
              !isVertical && comp.props.separator && idx < menuItems.length - 1
                ? sep
                : "";
            return `<a href="${item.href}" target="_blank" rel="noopener noreferrer" style="color:${textColor};text-decoration:none;padding:8px ${isVertical ? "0" : "16px"};font-weight:500;${menuFontSize}${isVertical ? "display:block;" : "display:inline-block;"}">${item.label}</a>${separator}`;
          })
          .join("");
        return `<div style="background-color:${menuBg};padding:${menuPadding};text-align:${menuAlign};">${linksHtml}</div>`;
      }

      case "conditional": {
        const variants = comp.props.variants || [];
        const activeIdx = comp.props.activeVariant || 0;
        const activeVariant = variants[activeIdx];
        if (activeVariant && activeVariant.components) {
          return activeVariant.components
            .map((c: EmailComponent) => componentToHTML(c))
            .join("");
        }
        const fallbackComps = comp.props.fallbackComponents || [];
        return fallbackComps
          .map((c: EmailComponent) => componentToHTML(c))
          .join("");
      }

      default:
        return "";
    }
  };

  const body = components.map(componentToHTML).join("\n");

  return `<!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Email Template</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: ${designSystem.typography.fontFamily}; background-color: ${designSystem.colors.background};">
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: ${designSystem.colors.background};">
        <tr>
          <td align="center" style="padding: 20px 0;">
            <table width="${designSystem.containerWidth}" cellpadding="0" cellspacing="0" border="0" style="max-width: ${designSystem.containerWidth}; background-color: #ffffff;">
              <tr>
                <td>
                  ${body}
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>`;
};

export const ExportModal: React.FC<ExportModalProps> = ({
  onClose,
  apiEndpoint,
}) => {
  const { components, template, designSystem } = useEmailEditor();
  const [status, setStatus] = React.useState<string>("");
  const [mjmlCode, setMjmlCode] = React.useState<string>("");
  const [htmlCode, setHtmlCode] = React.useState<string>("");
  const [isGenerating, setIsGenerating] = React.useState(false);

  // Use custom MJML API endpoint if provided
  const converterRef = React.useRef(new MJMLConverter(apiEndpoint));

  const generate = async () => {
    setIsGenerating(true);
    setStatus("Generating MJML...");
    try {
      const mjml = converterRef.current.templateToMJML({
        name: template.name || "Email",
        components,
      });
      setMjmlCode(mjml);
      setStatus("Converting to HTML...");
      let html = "";
      try {
        // Try API conversion if a custom endpoint was provided
        if (apiEndpoint) {
          html = await converterRef.current.mjmlToHTML(mjml);
        } else {
          // No custom endpoint: use basic HTML generation as browser fallback
          html = generateBasicHTML(components, designSystem);
        }
      } catch (err: unknown) {
        log.warn(
          "API conversion failed, using basic HTML generation:",
          err instanceof Error ? err.message : String(err),
        );
        html = generateBasicHTML(components, designSystem);
      }
      setHtmlCode(html);
      setStatus("Done");
    } catch (e: unknown) {
      setStatus("Error: " + (e instanceof Error ? e.message : String(e)));
    } finally {
      setIsGenerating(false);
    }
  };

  React.useEffect(() => {
    generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const copy = (value: string, label: string) => {
    navigator.clipboard
      .writeText(value)
      .then(() => {
        setStatus(`${label} copied to clipboard`);
      })
      .catch((err) => setStatus(`Failed to copy ${label}: ${err.message}`));
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(0,0,0,0.6)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 2000,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "var(--eb-surface)",
          borderRadius: 12,
          padding: 24,
          width: "90%",
          maxWidth: 900,
          maxHeight: "80vh",
          overflowY: "auto",
          boxShadow: "var(--eb-shadow-lg)",
          color: "var(--eb-text)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 12,
          }}
        >
          <h2 style={{ margin: 0, fontSize: 22, color: "var(--eb-text)" }}>
            Export Template
          </h2>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              fontSize: 26,
              cursor: "pointer",
              color: "var(--eb-muted)",
            }}
          >
            ×
          </button>
        </div>
        <p
          style={{
            marginTop: 0,
            fontSize: 13,
            color: "var(--eb-text-secondary)",
          }}
        >
          Generate MJML, HTML, and plain text versions of your email. (HTML
          requires MJML runtime server-side or API endpoint; browser fallback
          may not inline styles.)
        </p>
        <div
          style={{
            marginBottom: 10,
            fontSize: 12,
            color: isGenerating ? "var(--eb-accent)" : "var(--eb-muted)",
          }}
        >
          {status}
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))",
            gap: 12,
            marginBottom: 16,
          }}
        >
          <button
            disabled={!mjmlCode}
            onClick={() => copy(mjmlCode, "MJML")}
            style={{
              padding: "10px 14px",
              background: mjmlCode ? "#6610f2" : "var(--eb-surface-hover)",
              color: mjmlCode ? "white" : "var(--eb-muted)",
              border: "none",
              borderRadius: 6,
              cursor: mjmlCode ? "pointer" : "not-allowed",
              fontWeight: "bold",
              fontSize: 13,
            }}
          >
            Copy MJML
          </button>
          <button
            disabled={!htmlCode}
            onClick={() => copy(htmlCode, "HTML")}
            style={{
              padding: "10px 14px",
              background: htmlCode ? "#20c997" : "var(--eb-surface-hover)",
              color: htmlCode ? "white" : "var(--eb-muted)",
              border: "none",
              borderRadius: 6,
              cursor: htmlCode ? "pointer" : "not-allowed",
              fontWeight: "bold",
              fontSize: 13,
            }}
          >
            Copy HTML
          </button>
          <button
            onClick={generate}
            disabled={isGenerating}
            style={{
              padding: "10px 14px",
              background: isGenerating
                ? "var(--eb-surface-hover)"
                : "var(--eb-warning)",
              color: isGenerating ? "var(--eb-muted)" : "#212529",
              border: "none",
              borderRadius: 6,
              cursor: "pointer",
              fontWeight: "bold",
              fontSize: 13,
            }}
          >
            {isGenerating ? "Regenerating..." : "Regenerate"}
          </button>
        </div>
        <details style={{ marginBottom: 14 }}>
          <summary
            style={{
              cursor: "pointer",
              fontWeight: "bold",
              fontSize: 14,
              color: "var(--eb-text)",
            }}
          >
            MJML Output
          </summary>
          <pre
            style={{
              background: "var(--eb-surface-raised)",
              padding: 12,
              borderRadius: 6,
              fontSize: 12,
              overflowX: "auto",
              color: "var(--eb-text)",
              border: "1px solid var(--eb-border)",
            }}
          >
            {mjmlCode}
          </pre>
        </details>
        <details style={{ marginBottom: 14 }}>
          <summary
            style={{
              cursor: "pointer",
              fontWeight: "bold",
              fontSize: 14,
              color: "var(--eb-text)",
            }}
          >
            HTML Output
          </summary>
          <pre
            style={{
              background: "var(--eb-surface-raised)",
              padding: 12,
              borderRadius: 6,
              fontSize: 12,
              overflowX: "auto",
              color: "var(--eb-text)",
              border: "1px solid var(--eb-border)",
            }}
          >
            {htmlCode}
          </pre>
        </details>
      </div>
    </div>
  );
};
