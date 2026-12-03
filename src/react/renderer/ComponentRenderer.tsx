import React from "react";
import {
  EmailComponent,
  ColumnsComponent,
  sanitizeHtml,
  sanitizeRichText,
  getSocialLinks,
} from "../../core";
import { ColumnsRenderer } from "./ColumnsRenderer";
import { useEmailEditor } from "../context";
import { getSocialIcon } from "./socialIcons";
import { SectionRenderer } from "./SectionRenderer";
import type { ComponentRendererProps } from "../types";

export const ComponentRenderer: React.FC<ComponentRendererProps> = ({
  component,
  isPreviewMode = false,
}) => {
  const { designSystem } = useEmailEditor();

  const renderComponent = () => {
    switch (component.type) {
      case "text": {
        const hasCustomPadding =
          component.props.paddingTop ||
          component.props.paddingRight ||
          component.props.paddingBottom ||
          component.props.paddingLeft;
        const resolvedTextPadding = hasCustomPadding
          ? `${component.props.paddingTop || "0"} ${component.props.paddingRight || "0"} ${component.props.paddingBottom || "0"} ${component.props.paddingLeft || "0"}`
          : component.props.padding || "10px";
        const resolvedTextColor =
          component.props.color ||
          component.props.textColor ||
          designSystem.colors.text;
        // Text is stored as lightweight rich-text HTML. Render it sanitized so
        // formatting (bold/italic/underline/links) shows in the canvas while
        // staying email-safe. Falls back to the placeholder when empty.
        const rawText = component.props.text ?? "";
        const textHtml =
          rawText.trim().length > 0
            ? sanitizeRichText(rawText)
            : "Text content";
        return (
          <div
            style={{
              wordBreak: "break-word",
              fontSize:
                component.props.fontSize || designSystem.typography.fontSize.md,
              fontWeight:
                component.props.fontWeight ||
                designSystem.typography.fontWeight.normal,
              color: resolvedTextColor,
              backgroundColor: component.props.backgroundColor || undefined,
              fontFamily:
                component.props.fontFamily ||
                designSystem.typography.fontFamily,
              textAlign: component.props.align || designSystem.contentAlignment,
              lineHeight: component.props.lineHeight,
              padding: resolvedTextPadding,
            }}
            dangerouslySetInnerHTML={{ __html: textHtml }}
          />
        );
      }

      case "button": {
        // Support both paddingV/paddingH and padding shorthand
        const buttonPadding =
          component.props.paddingV && component.props.paddingH
            ? `${component.props.paddingV} ${component.props.paddingH}`
            : component.props.padding || "10px 20px";
        // Support both color and textColor for consistency
        const buttonTextColor =
          component.props.color || component.props.textColor || "#fff";

        return (
          <div
            style={{
              textAlign: component.props.align || "center",
              padding: "10px",
            }}
          >
            <a
              href={component.props.href || "#"}
              style={{
                display: "inline-block",
                backgroundColor:
                  component.props.backgroundColor ||
                  designSystem.colors.primary,
                color: buttonTextColor,
                padding: buttonPadding,
                borderRadius: component.props.borderRadius || "4px",
                textDecoration: "none",
                fontWeight: "bold",
                fontFamily: designSystem.typography.fontFamily,
              }}
            >
              {component.props.text || "Button"}
            </a>
          </div>
        );
      }

      case "image": {
        const shouldWrapWithLink =
          (component.props.isLinkEnabled ?? !!component.props.href) &&
          !!component.props.href;
        const linkTarget = component.props.linkTarget || "_self";
        const imageElement = (
          <img
            src={component.props.src || "https://placehold.co/600x400"}
            alt={component.props.alt || "Image"}
            style={{
              width: component.props.width || "auto",
              height: component.props.height || "auto",
              maxWidth: "100%",
            }}
          />
        );

        return (
          <div
            style={{
              textAlign: component.props.align || "center",
              padding: "10px",
            }}
          >
            {shouldWrapWithLink ? (
              <a
                href={component.props.href}
                target={linkTarget}
                rel={
                  linkTarget === "_blank" ? "noopener noreferrer" : undefined
                }
                style={{ display: "inline-block" }}
                onClick={(event) => {
                  if (!isPreviewMode) {
                    event.preventDefault();
                  }
                }}
              >
                {imageElement}
              </a>
            ) : (
              imageElement
            )}
          </div>
        );
      }

      case "divider":
        return (
          <hr
            style={{
              borderColor: component.props.borderColor || "#ddd",
              borderWidth: component.props.borderWidth || "1px",
              borderStyle: component.props.borderStyle || "solid",
              margin: component.props.padding || "20px 0",
            }}
          />
        );

      case "spacer":
        return (
          <div
            style={{
              height: component.props.height || "20px",
            }}
          />
        );

      case "video": {
        // Email clients do not support inline <video>. When a poster image is
        // provided, show it as a clickable image that opens the video URL in a
        // new tab. When absent, show a lightweight placeholder.
        const videoUrl = component.props.src || "#";
        const posterUrl = component.props.poster;
        const videoWidth = component.props.width || "100%";
        const videoHeight = component.props.height || "auto";

        const posterImg = (
          <img
            src={posterUrl}
            alt={component.props.alt || "Play video"}
            style={{
              display: "block",
              width: videoWidth,
              height: videoHeight,
              maxWidth: "100%",
              borderRadius: "4px",
            }}
          />
        );

        return (
          <div
            style={{
              textAlign: component.props.align || "center",
              padding: "10px",
            }}
          >
            {posterUrl ? (
              <a
                href={videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ display: "inline-block", cursor: "pointer" }}
                onClick={(event) => {
                  if (!isPreviewMode) {
                    event.preventDefault();
                  }
                }}
              >
                {posterImg}
              </a>
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  width: videoWidth,
                  height: videoHeight === "auto" ? "220px" : videoHeight,
                  maxWidth: "100%",
                  margin: "0 auto",
                  background: "#1f2933",
                  color: "#ffffff",
                  borderRadius: "4px",
                  fontSize: "14px",
                }}
              >
                <span style={{ fontSize: "40px", lineHeight: 1 }}>▶</span>
                <span>Add a poster image URL</span>
              </div>
            )}
          </div>
        );
      }

      case "html": {
        // Sanitize HTML content to prevent XSS attacks
        const rawHtml =
          component.props.html ||
          component.props.code ||
          "<div>Empty HTML Block</div>";
        const sanitizedHtml = sanitizeHtml(rawHtml);

        return (
          <div
            style={{
              textAlign: component.props.align || "left",
              padding: component.props.padding || "10px",
              backgroundColor: component.props.backgroundColor || "transparent",
            }}
            dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
          />
        );
      }

      case "social": {
        const icons = getSocialLinks(component.props);
        const iconSize = component.props.iconSize || "32px";
        const align = component.props.align || "center";

        return (
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              justifyContent:
                align === "left"
                  ? "flex-start"
                  : align === "right"
                    ? "flex-end"
                    : "center",
              alignItems: "center",
              gap: "12px",
              padding: "10px",
            }}
          >
            {icons.map(
              (icon: { url: string; platform: string }, index: number) => (
                <a
                  key={index}
                  href={icon.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    textDecoration: "none",
                    transition: "transform 0.2s, opacity 0.2s",
                    opacity: 0.9,
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.transform = "scale(1.15)";
                    e.currentTarget.style.opacity = "1";
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.transform = "scale(1)";
                    e.currentTarget.style.opacity = "0.9";
                  }}
                  title={
                    icon.platform.charAt(0).toUpperCase() +
                    icon.platform.slice(1)
                  }
                >
                  {getSocialIcon(icon.platform, iconSize)}
                </a>
              ),
            )}
          </div>
        );
      }

      case "columns":
        return (
          <ColumnsRenderer
            component={component as ColumnsComponent}
            isPreviewMode={isPreviewMode}
          />
        );

      case "section":
        return (
          <SectionRenderer
            component={component}
            isPreviewMode={isPreviewMode}
          />
        );

      case "accordion":
        return (
          <div style={{ padding: component.props.padding || "10px" }}>
            {(component.props.items || []).map(
              (
                item: { title: string; content: string; isOpen?: boolean },
                index: number,
              ) => (
                <div
                  key={index}
                  style={{
                    marginBottom: "8px",
                    border: `1px solid ${component.props.borderColor || "#dee2e6"}`,
                    borderRadius: "4px",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      backgroundColor:
                        component.props.titleBackground || "#f8f9fa",
                      color: component.props.titleColor || "#212529",
                      padding: "12px 16px",
                      fontWeight: "600",
                      cursor: "pointer",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <span>{item.title}</span>
                    <span>{item.isOpen ? "▼" : "▶"}</span>
                  </div>
                  {item.isOpen && (
                    <div
                      style={{
                        backgroundColor:
                          component.props.contentBackground || "#ffffff",
                        color: component.props.contentColor || "#6c757d",
                        padding: "12px 16px",
                        borderTop: `1px solid ${component.props.borderColor || "#dee2e6"}`,
                      }}
                    >
                      {item.content}
                    </div>
                  )}
                </div>
              ),
            )}
          </div>
        );

      case "carousel":
        return (
          <div style={{ position: "relative", width: "100%", padding: "10px" }}>
            <div
              style={{
                display: "flex",
                overflowX: "auto",
                gap: "10px",
                scrollSnapType: "x mandatory",
                scrollBehavior: "smooth",
                borderRadius: "8px",
              }}
            >
              {(component.props.items || []).map(
                (
                  item: {
                    image: string;
                    title?: string;
                    description?: string;
                    link?: string;
                    buttonText?: string;
                  },
                  index: number,
                ) => (
                  <div
                    key={index}
                    style={{
                      position: "relative",
                      minWidth: "100%",
                      scrollSnapAlign: "start",
                    }}
                  >
                    <img
                      src={item.image}
                      alt={item.title || "Carousel item"}
                      style={{
                        width: "100%",
                        height: component.props.height || "400px",
                        objectFit: "cover",
                        borderRadius: "8px",
                      }}
                    />
                    {item.title && (
                      <div
                        style={{
                          position: "absolute",
                          bottom: "20px",
                          left: "20px",
                          right: "20px",
                          backgroundColor: "rgba(0,0,0,0.7)",
                          color: "#ffffff",
                          padding: "16px",
                          borderRadius: "8px",
                        }}
                      >
                        <h3 style={{ margin: "0 0 8px 0", fontSize: "24px" }}>
                          {item.title}
                        </h3>
                        {item.description && (
                          <p style={{ margin: "0 0 12px 0", fontSize: "14px" }}>
                            {item.description}
                          </p>
                        )}
                        {item.buttonText && (
                          <a
                            href={item.link || "#"}
                            style={{
                              display: "inline-block",
                              backgroundColor: designSystem.colors.primary,
                              color: "#ffffff",
                              padding: "10px 20px",
                              borderRadius: "4px",
                              textDecoration: "none",
                              fontWeight: "600",
                            }}
                          >
                            {item.buttonText}
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                ),
              )}
            </div>
            {component.props.showDots && component.props.items.length > 1 && (
              <div
                style={{
                  marginTop: "12px",
                  display: "flex",
                  justifyContent: "center",
                  gap: "8px",
                }}
              >
                {component.props.items.map((_: unknown, i: number) => (
                  <div
                    key={i}
                    style={{
                      width: "8px",
                      height: "8px",
                      borderRadius: "50%",
                      backgroundColor:
                        i === 0
                          ? designSystem.colors.primary
                          : "rgba(0,0,0,0.3)",
                    }}
                  />
                ))}
              </div>
            )}
            <div
              style={{
                marginTop: "8px",
                fontSize: "12px",
                color: "#6c757d",
                textAlign: "center",
              }}
            >
              📱 Scroll to view {component.props.items?.length || 0} slides •
              Will be interactive in email
            </div>
          </div>
        );

      case "menu":
        const menuLayout = component.props.layout || "horizontal";
        return (
          <div
            style={{
              backgroundColor: component.props.backgroundColor || "#4F46E5",
              padding: component.props.padding || "15px 20px",
              textAlign: component.props.align || "center",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: menuLayout === "horizontal" ? "row" : "column",
                justifyContent:
                  component.props.align === "left"
                    ? "flex-start"
                    : component.props.align === "right"
                      ? "flex-end"
                      : "center",
                alignItems: "center",
                gap: menuLayout === "horizontal" ? "0" : "12px",
                flexWrap: "wrap",
              }}
            >
              {(component.props.items || []).map(
                (item: { label: string; href: string }, index: number) => (
                  <React.Fragment key={index}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        color: component.props.textColor || "#ffffff",
                        textDecoration: "none",
                        padding:
                          menuLayout === "horizontal" ? "8px 16px" : "8px 0",
                        fontWeight: "500",
                        fontSize: component.props.fontSize || undefined,
                        transition: "color 0.2s",
                      }}
                      onMouseOver={(e) => {
                        e.currentTarget.style.color =
                          component.props.hoverColor || "#7C3AED";
                      }}
                      onMouseOut={(e) => {
                        e.currentTarget.style.color =
                          component.props.textColor || "#ffffff";
                      }}
                    >
                      {item.label}
                    </a>
                    {component.props.separator &&
                      index < component.props.items.length - 1 &&
                      menuLayout === "horizontal" && (
                        <span
                          style={{
                            color:
                              component.props.separatorColor ||
                              "rgba(255,255,255,0.2)",
                          }}
                        >
                          |
                        </span>
                      )}
                  </React.Fragment>
                ),
              )}
            </div>
          </div>
        );

      case "conditional":
        const activeVariant =
          component.props.variants?.[component.props.activeVariant || 0];
        return (
          <div
            style={{
              border: "2px dashed #4F46E5",
              padding: "16px",
              borderRadius: "8px",
              position: "relative",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: "-12px",
                left: "12px",
                backgroundColor: "#4F46E5",
                color: "#ffffff",
                padding: "4px 12px",
                borderRadius: "4px",
                fontSize: "12px",
                fontWeight: "600",
              }}
            >
              🔀 {activeVariant?.name || "A/B Test"}
            </div>
            {activeVariant?.condition && (
              <div
                style={{
                  fontSize: "12px",
                  color: "#6c757d",
                  marginBottom: "12px",
                  fontFamily: "monospace",
                  backgroundColor: "#f8f9fa",
                  padding: "8px",
                  borderRadius: "4px",
                }}
              >
                Condition: {activeVariant.condition}
              </div>
            )}
            {(
              activeVariant?.components ||
              component.props.fallbackComponents ||
              []
            ).map((child: EmailComponent) => (
              <ComponentRenderer
                key={child.id}
                component={child}
                isPreviewMode={isPreviewMode}
              />
            ))}
          </div>
        );

      default:
        return <div>Unknown component type: {component.type}</div>;
    }
  };

  return renderComponent();
};
